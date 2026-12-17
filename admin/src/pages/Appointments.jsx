import { Button } from '@site/components/ui/Button.jsx';
import { StateMessage } from '@site/components/ui/StateMessage.jsx';
import { useToast } from '@site/components/ui/toast-context.js';
import { cx } from '@site/lib/cx.js';
import { formatFee, formatLongDay } from '@site/lib/format.js';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarSearch } from 'lucide-react';
import { useState } from 'react';
import { AppointmentsTable } from '../components/AppointmentsTable.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { ListSkeleton } from '../components/ListSkeleton.jsx';
import { LoadError } from '../components/LoadError.jsx';
import { api, errorMessage } from '../lib/api.js';
import { appointmentsQuery } from '../lib/queries.js';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'booked', label: 'Booked' },
  { value: 'paid', label: 'Paid' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const ACTIONS = {
  complete: {
    title: 'Mark as completed?',
    confirmLabel: 'Mark as completed',
    variant: 'primary',
    note: 'A completed appointment can’t be changed afterwards.',
  },
  cancel: {
    title: 'Cancel this appointment?',
    confirmLabel: 'Cancel appointment',
    variant: 'danger',
    note: 'The time will open up for someone else, and this can’t be undone.',
  },
};

/** Every appointment for an admin; only their own for a doctor. */
export function Appointments({ role }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data, error, isPending, refetch } = useQuery(appointmentsQuery(role));
  const [filter, setFilter] = useState('all');
  // Stays set while the dialog fades out, so whether it is open is separate
  const [request, setRequest] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const change = useMutation({
    mutationFn: ({ action, appointment }) =>
      api.patch(`/${role}/appointments/${appointment._id}/${action}`),
    onSuccess: (response) => toast(response.data.message),
    onError: (problem) => toast(errorMessage(problem), { tone: 'error' }),
    onSettled: () => {
      setDialogOpen(false);
      return queryClient.invalidateQueries({ queryKey: appointmentsQuery(role).queryKey });
    },
  });

  const ask = (action) => (appointment) => {
    setRequest({ action, appointment });
    setDialogOpen(true);
  };

  if (isPending) return <ListSkeleton label="Loading appointments" />;
  if (!data) {
    return (
      <LoadError
        title="The appointments didn’t load"
        error={error}
        onRetry={refetch}
        testId="appointments-error"
      />
    );
  }

  const matching = (value) =>
    value === 'all' ? data : data.filter(({ displayStatus }) => displayStatus === value);
  const shown = matching(filter);
  const { note, ...dialog } = ACTIONS[request?.action ?? 'cancel'];

  return (
    <>
      <div
        role="group"
        aria-label="Filter by status"
        className="no-scrollbar -mx-6 mb-6 flex gap-2 overflow-x-auto px-6 py-1 sm:-mx-1 sm:px-1"
      >
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            data-testid={`appointments-filter-${value}`}
            onClick={() => setFilter(value)}
            className={cx(
              'h-11 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition',
              filter === value
                ? 'border-teal-800 bg-teal-800 text-sand-50'
                : 'border-sand-200 hover:border-teal-800 hover:bg-teal-50',
            )}
          >
            {label} <span className="ml-1 tabular-nums">{matching(value).length}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <StateMessage
          icon={CalendarSearch}
          title={data.length === 0 ? 'No appointments yet' : `Nothing ${filter} right now`}
          data-testid="appointments-empty"
          action={
            data.length > 0 && (
              <Button
                variant="secondary"
                onClick={() => setFilter('all')}
                data-testid="appointments-show-all"
              >
                Show all appointments
              </Button>
            )
          }
        >
          {data.length === 0 && 'New bookings will show up here as patients make them.'}
        </StateMessage>
      ) : (
        <AppointmentsTable
          appointments={shown}
          showDoctor={role === 'admin'}
          onComplete={role === 'doctor' ? ask('complete') : undefined}
          onCancel={ask('cancel')}
        />
      )}

      <ConfirmDialog
        {...dialog}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={() => change.mutate(request)}
        pending={change.isPending}
        testId="confirm-dialog"
      >
        {request && (
          <div className="mt-3 grid gap-3 text-ink-600">
            <p>
              {request.appointment.userData.name}
              {role === 'admin' && ` with Dr. ${request.appointment.docData.name}`},{' '}
              {formatLongDay(request.appointment.slotDate)} at {request.appointment.slotTime}.{' '}
              {note}
            </p>
            {request.action === 'cancel' && request.appointment.paymentStatus === 'paid' && (
              <p data-testid="cancel-refund-note">
                The patient paid {formatFee(request.appointment.amount)} online. MediSlot doesn’t
                refund it automatically, so arrange that with them directly.
              </p>
            )}
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}
