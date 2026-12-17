import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, CircleCheck, Info, LoaderCircle, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../../lib/api.js';
import { cx } from '../../lib/cx.js';
import { formatFee, formatLongDay } from '../../lib/format.js';
import { appointmentsQuery, PRIVATE_KEY } from '../../lib/queries.js';
import { Button } from '../ui/Button.jsx';

const TONES = {
  pending: { icon: LoaderCircle, box: 'border-sand-200 bg-sand-100', colour: 'text-teal-600' },
  success: { icon: CircleCheck, box: 'border-success/40 bg-success/8', colour: 'text-success' },
  info: { icon: Info, box: 'border-sand-200 bg-sand-100', colour: 'text-teal-600' },
  error: { icon: CircleAlert, box: 'border-danger/40 bg-danger/8', colour: 'text-danger' },
};

/** Asks the API to confirm the payment with Stripe, then refreshes the list if it went through. */
const paymentQuery = (sessionId, queryClient) =>
  queryOptions({
    queryKey: [PRIVATE_KEY, 'payment', sessionId],
    queryFn: async ({ signal }) => {
      const response = await api.get('/payments/verify', {
        signal,
        params: { session_id: sessionId },
      });
      if (response.data.data.paid) {
        queryClient.invalidateQueries({ queryKey: appointmentsQuery.queryKey });
      }
      return response.data.data;
    },
    staleTime: Infinity,
  });

function describe({ data, error, isFetching }) {
  if (isFetching) return { tone: 'pending', title: 'Confirming your payment' };
  if (error) return { tone: 'error', title: 'We couldn’t confirm your payment', canRetry: true };
  if (data.processing) {
    return { tone: 'info', title: 'Your payment is being processed', canRetry: true };
  }
  if (!data.paid) return { tone: 'info', title: 'This payment isn’t complete', canRetry: true };
  return { tone: 'success', title: 'Payment received' };
}

function message({ data, error, isFetching }) {
  if (isFetching) return 'This takes a moment. Please keep the page open.';
  if (error) {
    return `${errorMessage(error)} If you were charged, the payment is safe with Stripe.`;
  }
  const { amount, docData, slotDate, slotTime, status } = data.appointment;
  if (data.processing) return 'Your bank is still confirming it. You don’t need to pay again.';
  if (!data.paid) return 'Nothing has been charged. You can pay from the appointment below.';
  if (status === 'cancelled') {
    return `You paid ${formatFee(amount)}, but this appointment had already been cancelled. Please contact the clinic about your payment.`;
  }
  return `You paid ${formatFee(amount)} for Dr. ${docData.name}, ${formatLongDay(slotDate)} at ${slotTime}.`;
}

/** The result of a trip to Stripe, read from the address it sent the patient back to. */
export function PaymentNotice() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const sessionId = params.get('session_id');
  const payment = useQuery({
    ...paymentQuery(sessionId, queryClient),
    enabled: Boolean(sessionId),
  });

  if (!sessionId && params.get('payment') !== 'cancelled') return null;

  const { tone, title, canRetry } = sessionId
    ? describe(payment)
    : { tone: 'info', title: 'You left before paying' };
  const { icon: Icon, box, colour } = TONES[tone];

  return (
    <div
      role="status"
      data-testid={`payment-${tone}`}
      className={cx('mt-8 flex gap-4 rounded-card border p-4 sm:p-6', box)}
    >
      <Icon
        aria-hidden="true"
        size={24}
        strokeWidth={1.5}
        className={cx('mt-0.5 shrink-0', colour, tone === 'pending' && 'animate-spin')}
      />
      <div className="min-w-0 grow">
        <p className="heading-sm text-h4">{title}</p>
        <p className="mt-1">
          {sessionId
            ? message(payment)
            : 'Nothing was charged and your appointment is still booked. You can pay whenever you’re ready.'}
        </p>
        {canRetry && (
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => payment.refetch()}
            data-testid="payment-retry"
          >
            Check again
          </Button>
        )}
      </div>
      {tone !== 'pending' && (
        <button
          type="button"
          aria-label="Dismiss payment message"
          data-testid="payment-dismiss"
          onClick={() => setParams({}, { replace: true })}
          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-control text-ink-600 transition hover:text-ink-900"
        >
          <X aria-hidden="true" size={20} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
