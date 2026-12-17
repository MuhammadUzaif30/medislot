import { handleWebhook, startCheckout, verifyCheckout } from '../services/payments.js';
import { respond } from '../utils/respond.js';

export async function checkout(req, res) {
  const url = await startCheckout(req.account, req.valid.params.appointmentId);
  respond(res, { url }, 'Continue to Stripe to pay.');
}

export async function verify(req, res) {
  const result = await verifyCheckout(req.account, req.valid.query.session_id);
  respond(res, result, result.paid ? 'Payment received.' : 'This payment hasn’t been completed.');
}

export async function webhook(req, res) {
  await handleWebhook(req.body, req.get('stripe-signature'));
  respond(res, { received: true });
}
