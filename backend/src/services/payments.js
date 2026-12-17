import Stripe from 'stripe';
import { Appointment } from '../models/Appointment.js';
import { AppError } from '../utils/AppError.js';
import { env, stripeEnabled } from '../utils/env.js';

const CURRENCY = 'pkr';
const MINOR_UNITS = 100; // Stripe counts in paisa

const apiUrl = env.STRIPE_API_URL && new URL(env.STRIPE_API_URL);
const stripe =
  stripeEnabled &&
  new Stripe(env.STRIPE_SECRET_KEY, {
    timeout: 10_000,
    maxNetworkRetries: 1,
    ...(apiUrl && {
      protocol: apiUrl.protocol.replace(':', ''),
      host: apiUrl.hostname,
      port: apiUrl.port,
    }),
  });

function requireStripe() {
  if (!stripe) {
    throw new AppError(503, 'Online payment isn’t set up yet. Your appointment is still booked.');
  }
}

/** Runs a Stripe call. Failures are logged, and reach the patient as one plain message. */
async function callStripe(request) {
  try {
    return await request();
  } catch (error) {
    if (error.code === 'resource_missing') return null;
    if (!(error instanceof Stripe.errors.StripeError)) throw error;
    console.error(`Stripe ${error.type}: ${error.message}`);
    throw new AppError(502, 'We couldn’t reach the payment service. Please try again in a minute.');
  }
}

/**
 * Records a paid session once; repeats change nothing, so verify and the webhook can both call it.
 * The status is left alone: if the appointment was cancelled while the patient was paying, the
 * money was still taken and the record has to show that.
 */
async function recordPayment(session) {
  const appointmentId = session.metadata?.appointmentId;
  await Appointment.updateOne(
    { _id: appointmentId, paymentStatus: 'unpaid' },
    { $set: { paymentStatus: 'paid', paidAt: new Date(), stripeSessionId: session.id } },
  );
  return Appointment.findById(appointmentId);
}

const alreadyPaid = () => new AppError(409, 'This appointment is already paid.');

/** Returns the Stripe page where the patient pays for this appointment. */
export async function startCheckout(user, appointmentId) {
  const appointment = await Appointment.findById(appointmentId).select('+stripeSessionId');
  if (!appointment) throw new AppError(404, 'We couldn’t find that appointment.');
  if (!appointment.userId.equals(user._id)) {
    throw new AppError(403, 'This appointment belongs to someone else.');
  }
  if (appointment.status !== 'booked') {
    throw new AppError(409, `This appointment is ${appointment.status}, so it can’t be paid.`);
  }
  if (appointment.paymentStatus === 'paid') throw alreadyPaid();
  requireStripe();

  // Reuse a page that is still open, so the same appointment can't be paid twice
  const previousId = appointment.stripeSessionId;
  const previous =
    previousId && (await callStripe(() => stripe.checkout.sessions.retrieve(previousId)));
  if (previous?.payment_status === 'paid') {
    await recordPayment(previous);
    throw alreadyPaid();
  }
  if (previous?.status === 'open') return previous.url;
  if (previous?.status === 'complete') {
    throw new AppError(409, 'Your payment is still being processed. Check back in a little while.');
  }

  const { docData, slotDate, slotTime, amount } = appointment;
  const session = await callStripe(() =>
    stripe.checkout.sessions.create(
      {
        mode: 'payment',
        customer_email: appointment.userData.email,
        client_reference_id: String(appointment._id),
        metadata: { appointmentId: String(appointment._id) },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: CURRENCY,
              unit_amount: amount * MINOR_UNITS,
              product_data: {
                name: `Appointment with Dr. ${docData.name}`,
                description: `${docData.speciality}, ${slotDate} at ${slotTime}`,
              },
            },
          },
        ],
        success_url: `${env.SITE_URL}/appointments?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env.SITE_URL}/appointments?payment=cancelled`,
      },
      // Two quick clicks get the same session instead of two
      { idempotencyKey: `checkout-${appointment._id}-${previousId ?? 'first'}` },
    ),
  );
  if (!session) throw new AppError(502, 'The payment page couldn’t be opened. Please try again.');

  const saved = await Appointment.updateOne(
    { _id: appointment._id, status: 'booked' },
    { $set: { stripeSessionId: session.id } },
  );
  if (saved.matchedCount === 0) {
    await closeCheckout(session.id);
    throw new AppError(409, 'This appointment was just changed, so it can’t be paid.');
  }
  return session.url;
}

/** Checks with Stripe whether a session was paid, and records it if so. */
export async function verifyCheckout(user, sessionId) {
  requireStripe();
  const session = await callStripe(() => stripe.checkout.sessions.retrieve(sessionId));
  const appointmentId = session?.metadata?.appointmentId;
  const appointment = appointmentId && (await Appointment.findById(appointmentId));
  if (!appointment) throw new AppError(404, 'We couldn’t find that payment.');
  if (!appointment.userId.equals(user._id)) {
    throw new AppError(403, 'This payment belongs to someone else.');
  }
  if (session.payment_status === 'paid') {
    return { paid: true, processing: false, appointment: await recordPayment(session) };
  }
  // Some payment methods finish the checkout first and confirm the money later
  return { paid: false, processing: session.status === 'complete', appointment };
}

/** Closes the payment page of an appointment that can no longer be paid. Best effort. */
export async function closeCheckout(sessionId) {
  if (!stripe || !sessionId) return;
  try {
    await stripe.checkout.sessions.expire(sessionId);
  } catch (error) {
    // Stripe refuses when the session is already paid or expired, which is fine
    if (error.type !== 'StripeInvalidRequestError') {
      console.warn(`Could not close checkout ${sessionId}: ${error.message}`);
    }
  }
}

const PAID_EVENTS = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];

/** Stripe calls this itself, which also covers patients who never return to the site. */
export async function handleWebhook(rawBody, signature) {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    throw new AppError(503, 'The payment webhook isn’t set up.');
  }
  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature ?? '', env.STRIPE_WEBHOOK_SECRET);
  } catch {
    throw new AppError(400, 'The webhook signature is not valid.');
  }
  if (PAID_EVENTS.includes(event.type) && event.data.object.payment_status === 'paid') {
    await recordPayment(event.data.object);
  }
}
