import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, CloudOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AppointmentCard,
  AppointmentCardSkeleton,
} from '../components/appointments/AppointmentCard.jsx';
import { CancelDialog } from '../components/appointments/CancelDialog.jsx';
import { PaymentNotice } from '../components/appointments/PaymentNotice.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StateMessage } from '../components/ui/StateMessage.jsx';
import { useToast } from '../components/ui/toast-context.js';
import { api, errorMessage } from '../lib/api.js';
import { appointmentsQuery } from '../lib/queries.js';
import { hasStarted } from '../lib/schedule.js';

const slotKey = ({ slotDate, slotTime }) => `${slotDate} ${slotTime}`;

/** Open appointments with the soonest first, then everything else with the latest first. */
function split(appointments) {
  const isUpcoming = (item) => item.status === 'booked' && !hasStarted(item);
  const bySlot = (a, b) => slotKey(a).localeCompare(slotKey(b));
  return {
    upcoming: appointments.filter(isUpcoming).sort(bySlot),
    history: appointments.filter((item) => !isUpcoming(item)).sort((a, b) => bySlot(b, a)),
  };
}

export function Appointments() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data, error, isPending, refetch } = useQuery(appointmentsQuery);
  const [cancelling, setCancelling] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { upcoming, history } = split(data ?? []);

  const cancel = useMutation({
    mutationFn: ({ _id }) => api.patch(`/appointments/${_id}/cancel`),
    onSuccess: () => toast('Appointment cancelled.'),
    onError: (problem) => toast(errorMessage(problem), { tone: 'error' }),
    onSettled: (_data, _error, { docId }) => {
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['slots', docId] });
      return queryClient.invalidateQueries({ queryKey: appointmentsQuery.queryKey });
    },
  });

  const pay = useMutation({
    mutationFn: ({ _id }) => api.post(`/payments/checkout/${_id}`),
    onSuccess: (response) => {
      setLeaving(true);
      window.location.assign(response.data.data.url);
    },
    onError: (problem) => {
      toast(errorMessage(problem), { tone: 'error' });
      // It may have been paid, completed or cancelled somewhere else
      queryClient.invalidateQueries({ queryKey: appointmentsQuery.queryKey });
    },
  });

  // The browser's Back button can bring this page back exactly as it was when it left for Stripe
  useEffect(() => {
    const onReturn = ({ persisted }) => persisted && setLeaving(false);
    window.addEventListener('pageshow', onReturn);
    return () => window.removeEventListener('pageshow', onReturn);
  }, []);

  const renderCard = (appointment) => (
    <li key={appointment._id}>
      <AppointmentCard
        appointment={appointment}
        paying={(pay.isPending || leaving) && pay.variables._id === appointment._id}
        onPay={pay.mutate}
        onCancel={(item) => {
          setCancelling(item);
          setDialogOpen(true);
        }}
      />
    </li>
  );

  return (
    <div className="container-page pt-28 pb-16 lg:pt-36 lg:pb-32">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <h1 className="heading-lg text-h1">Your appointments</h1>
          {data?.length > 0 && (
            <Button to="/doctors" variant="secondary" data-testid="appointments-book">
              Book another
            </Button>
          )}
        </div>

        <PaymentNotice />

        <div className="mt-10 lg:mt-14">
          {isPending && (
            <div className="grid gap-4" role="status" aria-label="Loading appointments">
              <AppointmentCardSkeleton />
              <AppointmentCardSkeleton />
            </div>
          )}
          {error && !data && (
            <StateMessage
              icon={CloudOff}
              title="Your appointments didn’t load"
              data-testid="appointments-error"
              action={
                <Button
                  variant="secondary"
                  onClick={() => refetch()}
                  data-testid="appointments-retry"
                >
                  Try again
                </Button>
              }
            >
              {errorMessage(error)}
            </StateMessage>
          )}
          {data && upcoming.length === 0 && (
            <StateMessage
              icon={CalendarPlus}
              title="Nothing coming up"
              data-testid="appointments-empty"
              action={
                <Button to="/doctors" data-testid="appointments-find-doctor">
                  Find a doctor
                </Button>
              }
            >
              Pick a doctor and a time, and the booking will show up here.
            </StateMessage>
          )}
          {upcoming.length > 0 && (
            <section aria-labelledby="upcoming-title">
              <h2 id="upcoming-title" className="heading-sm mb-5 text-h3">
                Coming up
              </h2>
              <ul className="grid gap-4" data-testid="appointments-upcoming">
                {upcoming.map(renderCard)}
              </ul>
            </section>
          )}
          {history.length > 0 && (
            <section aria-labelledby="history-title" className="mt-12 lg:mt-16">
              <h2 id="history-title" className="heading-sm mb-5 text-h3">
                Past and cancelled
              </h2>
              <ul className="grid gap-4" data-testid="appointments-history">
                {history.map(renderCard)}
              </ul>
            </section>
          )}
        </div>
      </div>

      <CancelDialog
        appointment={cancelling}
        open={dialogOpen}
        pending={cancel.isPending}
        onClose={() => setDialogOpen(false)}
        onConfirm={() => cancel.mutate(cancelling)}
      />
    </div>
  );
}
