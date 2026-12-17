import { Badge } from '@site/components/ui/Badge.jsx';
import { useMediaQuery } from '@site/hooks/useMediaQuery.js';
import { formatFee, formatShortDay } from '@site/lib/format.js';
import { CircleCheck, CircleX, Ellipsis } from 'lucide-react';
import { TD, TH, THEAD, TR } from '../lib/table-classes.js';
import { Avatar } from './Avatar.jsx';
import { Menu } from './Menu.jsx';
import { TableFrame } from './TableFrame.jsx';

const CANCELLED_BY = { patient: 'By the patient', doctor: 'By the doctor', admin: 'By an admin' };

function Person({ name, detail, image, testId }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar src={image} className="size-10" />
      <div className="min-w-0">
        <p className="truncate font-medium" data-testid={testId}>
          {name}
        </p>
        <p className="truncate text-sm text-ink-600">{detail}</p>
      </div>
    </div>
  );
}

const Patient = ({ appointment: { _id, userData } }) => (
  <Person
    name={userData.name}
    detail={userData.email}
    image={userData.image}
    testId={`appointment-patient-${_id}`}
  />
);

const DoctorPerson = ({ appointment: { _id, docData } }) => (
  <Person
    name={`Dr. ${docData.name}`}
    detail={docData.speciality}
    image={docData.image}
    testId={`appointment-doctor-${_id}`}
  />
);

function Status({ appointment }) {
  const { _id, displayStatus, paymentStatus, cancelledBy } = appointment;
  const closed = ['cancelled', 'completed'].includes(displayStatus);
  // The "Paid" badge already says it for open appointments
  const paid = closed && paymentStatus === 'paid';
  const note =
    displayStatus === 'cancelled'
      ? `${CANCELLED_BY[cancelledBy]}${paid ? ', paid online' : ''}`
      : paid && 'Paid online';
  return (
    <div>
      <Badge status={displayStatus} data-testid={`appointment-status-${_id}`} />
      {note && <p className="mt-1 text-sm text-ink-600">{note}</p>}
    </div>
  );
}

function Actions({ appointment, onComplete, onCancel }) {
  // Only an open appointment can still change
  if (appointment.status !== 'booked') return null;
  const { _id: id, userData } = appointment;
  return (
    <Menu
      button={<Ellipsis aria-hidden="true" size={20} strokeWidth={1.5} />}
      buttonClassName="grid size-11 place-items-center rounded-control text-ink-600 transition hover:bg-sand-100 hover:text-ink-900"
      aria-label={`Actions for ${userData.name}’s appointment`}
      data-testid={`appointment-actions-${id}`}
      items={[
        onComplete && {
          label: 'Mark as completed',
          icon: CircleCheck,
          testId: `appointment-complete-${id}`,
          onSelect: () => onComplete(appointment),
        },
        {
          label: 'Cancel appointment',
          icon: CircleX,
          testId: `appointment-cancel-${id}`,
          onSelect: () => onCancel(appointment),
        },
      ].filter(Boolean)}
    />
  );
}

/** A table on wide screens, cards on narrow ones. */
export function AppointmentsTable({ appointments, showDoctor, onComplete, onCancel }) {
  const wide = useMediaQuery('(min-width: 64rem)');

  if (!wide) {
    return (
      <ul className="grid gap-4" data-testid="appointments-list">
        {appointments.map((appointment) => (
          <li
            key={appointment._id}
            data-testid={`appointment-${appointment._id}`}
            className="rounded-card border border-sand-200 p-4 shadow-soft sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <Patient appointment={appointment} />
              <Actions appointment={appointment} onComplete={onComplete} onCancel={onCancel} />
            </div>
            {showDoctor && (
              <div className="mt-4">
                <DoctorPerson appointment={appointment} />
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-t border-sand-200 pt-4">
              <p className="tabular-nums">
                <span className="font-medium">
                  {formatShortDay(appointment.slotDate)} at {appointment.slotTime}
                </span>
                <span className="block text-sm text-ink-600">{formatFee(appointment.amount)}</span>
              </p>
              <Status appointment={appointment} />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <TableFrame label="Appointments" data-testid="appointments-list">
      <thead className={THEAD}>
        <tr>
          <th scope="col" className={TH}>
            Patient
          </th>
          {showDoctor && (
            <th scope="col" className={TH}>
              Doctor
            </th>
          )}
          <th scope="col" className={TH}>
            Date and time
          </th>
          <th scope="col" className={`${TH} text-right`}>
            Fee
          </th>
          <th scope="col" className={TH}>
            Status
          </th>
          <th scope="col" className={TH}>
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {appointments.map((appointment) => (
          <tr key={appointment._id} data-testid={`appointment-${appointment._id}`} className={TR}>
            <td className={`${TD} max-w-64`}>
              <Patient appointment={appointment} />
            </td>
            {showDoctor && (
              <td className={`${TD} max-w-64`}>
                <DoctorPerson appointment={appointment} />
              </td>
            )}
            <td className={`${TD} whitespace-nowrap tabular-nums`}>
              {formatShortDay(appointment.slotDate)}
              <span className="block text-sm text-ink-600">{appointment.slotTime}</span>
            </td>
            <td className={`${TD} text-right whitespace-nowrap tabular-nums`}>
              {formatFee(appointment.amount)}
            </td>
            <td className={TD}>
              <Status appointment={appointment} />
            </td>
            <td className={`${TD} w-0`}>
              <Actions appointment={appointment} onComplete={onComplete} onCancel={onCancel} />
            </td>
          </tr>
        ))}
      </tbody>
    </TableFrame>
  );
}
