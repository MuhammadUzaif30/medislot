import { Button } from '@site/components/ui/Button.jsx';
import { StateMessage } from '@site/components/ui/StateMessage.jsx';
import { useMediaQuery } from '@site/hooks/useMediaQuery.js';
import { formatFee, plural } from '@site/lib/format.js';
import { useQuery } from '@tanstack/react-query';
import { Plus, Stethoscope } from 'lucide-react';
import { Avatar } from '../components/Avatar.jsx';
import { ListSkeleton } from '../components/ListSkeleton.jsx';
import { LoadError } from '../components/LoadError.jsx';
import { Switch } from '../components/Switch.jsx';
import { TableFrame } from '../components/TableFrame.jsx';
import { useOptimisticAvailability } from '../hooks/useOptimisticAvailability.js';
import { api } from '../lib/api.js';
import { doctorsQuery } from '../lib/queries.js';
import { TD, TH, THEAD, TR } from '../lib/table-classes.js';

function Identity({ doctor }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar src={doctor.image} className="size-10" />
      <div className="min-w-0">
        <p className="truncate font-medium" data-testid={`doctor-name-${doctor._id}`}>
          Dr. {doctor.name}
        </p>
        <p className="truncate text-sm text-ink-600">{doctor.email}</p>
      </div>
    </div>
  );
}

function AvailabilitySwitch({ doctor, onChange }) {
  return (
    <Switch
      checked={doctor.available}
      onChange={(available) => onChange({ id: doctor._id, name: doctor.name, available })}
      label={`Dr. ${doctor.name} is taking bookings`}
      data-testid={`doctor-availability-${doctor._id}`}
      className="min-w-34"
    >
      {doctor.available ? 'Available' : 'Unavailable'}
    </Switch>
  );
}

export function Doctors() {
  const wide = useMediaQuery('(min-width: 64rem)');
  const { data: doctors, error, isPending, refetch } = useQuery(doctorsQuery);
  const availability = useOptimisticAvailability({
    queryKey: doctorsQuery.queryKey,
    save: ({ id, available }) => api.patch(`/admin/doctors/${id}/availability`, { available }),
    apply: (list, { id, available }) =>
      list.map((doctor) => (doctor._id === id ? { ...doctor, available } : doctor)),
  });

  if (isPending) return <ListSkeleton label="Loading doctors" />;
  if (!doctors) {
    return (
      <LoadError
        title="The doctors didn’t load"
        error={error}
        onRetry={refetch}
        testId="doctors-error"
      />
    );
  }

  const open = doctors.filter(({ available }) => available).length;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-ink-600" role="status" data-testid="doctors-count">
          {plural(doctors.length, 'doctor')}, {open} taking bookings
        </p>
        <Button to="/admin/doctors/new" size="sm" data-testid="doctors-add">
          <Plus aria-hidden="true" size={20} strokeWidth={1.5} />
          Add a doctor
        </Button>
      </div>

      {doctors.length === 0 && (
        <StateMessage icon={Stethoscope} title="No doctors yet" data-testid="doctors-empty">
          Add the first one and patients can start booking.
        </StateMessage>
      )}

      {doctors.length > 0 && !wide && (
        <ul className="grid gap-4 md:grid-cols-2" data-testid="doctors-list">
          {doctors.map((doctor) => (
            <li
              key={doctor._id}
              data-testid={`doctor-${doctor._id}`}
              className="rounded-card border border-sand-200 p-4 shadow-soft sm:p-5"
            >
              <Identity doctor={doctor} />
              <p className="mt-4 text-sm text-ink-600 tabular-nums">
                {doctor.speciality}
                <br />
                {plural(doctor.experience, 'year')}, {formatFee(doctor.fees)} per visit
              </p>
              <div className="mt-3 border-t border-sand-200 pt-2">
                <AvailabilitySwitch doctor={doctor} onChange={availability.mutate} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {doctors.length > 0 && wide && (
        <TableFrame label="Doctors" data-testid="doctors-list">
          <thead className={THEAD}>
            <tr>
              <th scope="col" className={TH}>
                Doctor
              </th>
              <th scope="col" className={TH}>
                Speciality
              </th>
              <th scope="col" className={`${TH} text-right`}>
                Experience
              </th>
              <th scope="col" className={`${TH} text-right`}>
                Fee
              </th>
              <th scope="col" className={TH}>
                Bookings
              </th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr key={doctor._id} data-testid={`doctor-${doctor._id}`} className={TR}>
                <td className={`${TD} max-w-80`}>
                  <Identity doctor={doctor} />
                </td>
                <td className={TD}>{doctor.speciality}</td>
                <td className={`${TD} text-right whitespace-nowrap tabular-nums`}>
                  {plural(doctor.experience, 'year')}
                </td>
                <td className={`${TD} text-right whitespace-nowrap tabular-nums`}>
                  {formatFee(doctor.fees)}
                </td>
                <td className={`${TD} w-0`}>
                  <AvailabilitySwitch doctor={doctor} onChange={availability.mutate} />
                </td>
              </tr>
            ))}
          </tbody>
        </TableFrame>
      )}
    </>
  );
}
