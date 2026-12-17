import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarX, CloudOff } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSession } from '../../hooks/useSession.js';
import { api, errorMessage } from '../../lib/api.js';
import { formatFee, formatLongDay, formatShortDay } from '../../lib/format.js';
import { appointmentsQuery, doctorsQuery, slotsQuery } from '../../lib/queries.js';
import { addDays, bookingDates, firstBookingDate } from '../../lib/schedule.js';
import { Button } from '../ui/Button.jsx';
import { FormAlert } from '../ui/FormAlert.jsx';
import { StateMessage } from '../ui/StateMessage.jsx';
import { useToast } from '../ui/toast-context.js';
import { DateStrip } from './DateStrip.jsx';
import { SlotPicker, SlotPickerSkeleton } from './SlotPicker.jsx';

/** Date, time and confirmation for one available doctor. */
export function BookingPanel({ doctor }) {
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isLoggedIn } = useSession();

  // A visitor who had to log in first comes back with their choice in the address
  const [params] = useSearchParams();
  const [dates] = useState(bookingDates);
  const [date, setDate] = useState(() =>
    dates.includes(params.get('date')) ? params.get('date') : firstBookingDate(),
  );
  const [chosenTime, setChosenTime] = useState(() => params.get('time'));

  const slots = useQuery(slotsQuery(doctor._id, date));
  const times = slots.data?.slots;
  // A time that has been taken or has passed since it was chosen no longer counts
  const time = times?.includes(chosenTime) ? chosenTime : null;
  const nextDate = dates.includes(addDays(date, 1)) ? addDays(date, 1) : null;

  const goToLogin = () =>
    navigate('/login', {
      state: { from: `/doctors/${doctor._id}?${new URLSearchParams({ date, time })}` },
    });

  const booking = useMutation({
    mutationFn: () =>
      api.post('/appointments', { docId: doctor._id, slotDate: date, slotTime: time }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentsQuery.queryKey });
      queryClient.invalidateQueries({ queryKey: ['slots', doctor._id] });
      toast(`Booked: Dr. ${doctor.name}, ${formatShortDay(date)} at ${time}.`);
      navigate('/appointments');
    },
    onError: (error) => {
      if (error.response?.status === 401) return goToLogin();
      // Taken, passed, or the doctor stopped taking bookings: show what is still open
      setChosenTime(null);
      queryClient.invalidateQueries({ queryKey: ['slots', doctor._id] });
      queryClient.invalidateQueries({ queryKey: doctorsQuery.queryKey });
      return undefined;
    },
  });

  const choose = (setter) => (value) => {
    booking.reset();
    setter(value);
  };
  const chooseTime = choose(setChosenTime);
  const chooseDate = choose((value) => {
    setDate(value);
    setChosenTime(null);
  });

  return (
    <div data-testid="booking">
      <DateStrip dates={dates} today={dates[0]} selected={date} onSelect={chooseDate} />

      <div className="mt-8 min-h-80">
        {slots.isPending && <SlotPickerSkeleton />}
        {slots.error && !times && (
          <StateMessage
            icon={CloudOff}
            title="The times didn’t load"
            data-testid="booking-slots-error"
            action={
              <Button
                variant="secondary"
                onClick={() => slots.refetch()}
                data-testid="booking-slots-retry"
              >
                Try again
              </Button>
            }
          >
            {errorMessage(slots.error)}
          </StateMessage>
        )}
        {times?.length === 0 && (
          <StateMessage
            icon={CalendarX}
            title={`Nothing left on ${formatLongDay(date)}`}
            data-testid="booking-slots-empty"
            action={
              nextDate && (
                <Button
                  variant="secondary"
                  onClick={() => chooseDate(nextDate)}
                  data-testid="booking-next-day"
                >
                  See {formatLongDay(nextDate)}
                </Button>
              )
            }
          >
            Every time on this day is taken or has passed.
          </StateMessage>
        )}
        {times?.length > 0 && <SlotPicker slots={times} selected={time} onSelect={chooseTime} />}
      </div>

      <div
        data-testid="booking-summary"
        className="sticky bottom-4 z-20 mt-10 flex flex-wrap items-center justify-between gap-4 rounded-card border border-sand-200 bg-sand-50 p-4 shadow-lift sm:px-6"
      >
        {booking.error && booking.error.response?.status !== 401 && (
          <FormAlert className="w-full" data-testid="booking-error">
            {errorMessage(booking.error)}
          </FormAlert>
        )}
        <div className="min-w-0 flex-1">
          <p className="heading-sm truncate text-lg">Dr. {doctor.name}</p>
          <p className="text-sm text-ink-600 tabular-nums" aria-live="polite">
            <span data-testid="booking-summary-slot">
              {time ? `${formatShortDay(date)} at ${time}` : 'Choose a time'}
            </span>
            <span aria-hidden="true"> · </span>
            <span className="whitespace-nowrap" data-testid="booking-summary-fee">
              {formatFee(doctor.fees)}
            </span>
          </p>
        </div>
        <Button
          variant={time ? 'accent' : 'primary'}
          disabled={!time}
          loading={booking.isPending}
          onClick={isLoggedIn ? () => booking.mutate() : goToLogin}
          data-testid="booking-submit"
        >
          {isLoggedIn || !time ? 'Book' : 'Log in to book'}
        </Button>
      </div>
    </div>
  );
}
