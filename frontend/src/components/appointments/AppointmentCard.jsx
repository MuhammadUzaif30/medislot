import { CalendarDays, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { imageUrl } from '../../lib/api.js';
import { cx } from '../../lib/cx.js';
import { formatFee, formatLongDay } from '../../lib/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';

const CANCELLED_BY = {
  patient: 'Cancelled by you',
  doctor: 'Cancelled by the doctor',
  admin: 'Cancelled by MediSlot',
};

const CARD = 'rounded-card border border-sand-200 bg-sand-50 p-4 shadow-soft sm:p-6';

function paymentNote({ displayStatus, paymentStatus, cancelledBy }) {
  const paid = paymentStatus === 'paid';
  if (displayStatus === 'cancelled') {
    return `${CANCELLED_BY[cancelledBy] ?? 'Cancelled'}${paid ? ', after payment' : ''}`;
  }
  return paid ? 'Paid online' : 'Not paid online';
}

export function AppointmentCard({ appointment, onCancel, onPay, paying }) {
  const { _id: id, docId, docData, slotDate, slotTime, amount, displayStatus } = appointment;
  const isOpen = appointment.status === 'booked';
  const canPay = displayStatus === 'booked';

  return (
    <article
      aria-labelledby={`appointment-${id}`}
      data-testid={`appointment-${id}`}
      className={CARD}
    >
      <div className="flex gap-4 sm:gap-6">
        <img
          src={imageUrl(docData.image)}
          alt=""
          width={400}
          height={500}
          loading="lazy"
          className="aspect-4/5 w-18 shrink-0 self-start rounded-image bg-sand-100 object-cover sm:w-28"
        />
        <div className="min-w-0 grow">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div>
              <h3 id={`appointment-${id}`} className="heading-sm text-lg sm:text-h4">
                <Link
                  to={`/doctors/${docId}`}
                  data-testid={`appointment-doctor-${id}`}
                  className="rounded-control underline-offset-4 hover:underline"
                >
                  Dr. {docData.name}
                </Link>
              </h3>
              <p className="text-sm text-ink-600">{docData.speciality}</p>
            </div>
            <Badge status={displayStatus} data-testid={`appointment-status-${id}`} />
          </div>

          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-medium tabular-nums">
            <span className="flex items-center gap-2" data-testid={`appointment-date-${id}`}>
              <CalendarDays
                aria-hidden="true"
                size={20}
                strokeWidth={1.5}
                className="text-teal-600"
              />
              {formatLongDay(slotDate)}
            </span>
            <span className="flex items-center gap-2" data-testid={`appointment-time-${id}`}>
              <Clock aria-hidden="true" size={20} strokeWidth={1.5} className="text-teal-600" />
              {slotTime}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-sand-200 pt-4 sm:mt-6 sm:pt-5">
        <p className="text-sm text-ink-600">
          <span className="font-medium text-ink-900 tabular-nums">{formatFee(amount)}</span>
          <span aria-hidden="true"> · </span>
          <span data-testid={`appointment-payment-${id}`}>{paymentNote(appointment)}</span>
        </p>
        {isOpen && (
          <div className={cx('flex gap-3', canPay && 'grow sm:grow-0')}>
            <Button
              variant="ghost"
              size="sm"
              className="grow"
              onClick={() => onCancel(appointment)}
              aria-label={`Cancel appointment with Dr. ${docData.name}`}
              data-testid={`appointment-cancel-${id}`}
            >
              Cancel
            </Button>
            {canPay && (
              <Button
                size="sm"
                className="grow"
                loading={paying}
                onClick={() => onPay(appointment)}
                aria-label={`Pay online for Dr. ${docData.name}`}
                data-testid={`appointment-pay-${id}`}
              >
                Pay online
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <div className={CARD}>
      <div className="flex gap-4 sm:gap-6">
        <Skeleton className="aspect-4/5 w-18 shrink-0 rounded-image sm:w-28" />
        <div className="grow">
          <Skeleton className="h-6 w-48 max-w-full rounded-full" />
          <Skeleton className="mt-3 h-4 w-32 rounded-full" />
          <Skeleton className="mt-6 h-5 w-56 max-w-full rounded-full" />
        </div>
      </div>
      <Skeleton className="mt-6 h-11 w-full rounded-control" />
    </div>
  );
}
