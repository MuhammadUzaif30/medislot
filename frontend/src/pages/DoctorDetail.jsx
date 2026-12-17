import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CalendarOff, CloudOff, UserRoundSearch } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BookingPanel } from '../components/booking/BookingPanel.jsx';
import { DoctorGrid } from '../components/doctors/DoctorGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { StateMessage } from '../components/ui/StateMessage.jsx';
import { errorMessage, imageUrl } from '../lib/api.js';
import { cx } from '../lib/cx.js';
import { formatFee, plural } from '../lib/format.js';
import { doctorQuery, doctorsQuery } from '../lib/queries.js';
import { specialityPath } from '../lib/specialities.js';

const RELATED_COUNT = 4;

/** Same speciality first, then whoever else is taking bookings. */
function pickRelated(doctors, current) {
  const others = doctors.filter(({ _id, available }) => available && _id !== current._id);
  const isSame = (doctor) => doctor.speciality === current.speciality;
  return [...others.filter(isSame), ...others.filter((doctor) => !isSame(doctor))].slice(
    0,
    RELATED_COUNT,
  );
}

function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading doctor" className="grid gap-8 md:grid-cols-12 md:gap-12">
      <Skeleton className="aspect-4/5 w-full rounded-card md:col-span-5 lg:col-span-4" />
      <div className="md:col-span-7 lg:col-span-8">
        <Skeleton className="h-5 w-40 rounded-full" />
        <Skeleton className="mt-5 h-12 w-4/5 rounded-control" />
        <Skeleton className="mt-8 h-20 w-full rounded-control" />
        <Skeleton className="mt-8 h-32 w-full rounded-control" />
      </div>
    </div>
  );
}

function DoctorProfile({ doctor }) {
  const { name, speciality, degree, experience, fees, about, address, available, image } = doctor;
  const facts = [
    { label: 'Experience', value: plural(experience, 'year'), testId: 'doctor-experience' },
    { label: 'Fee per visit', value: formatFee(fees), testId: 'doctor-fee' },
    {
      label: 'Clinic',
      value: [address.line1, address.line2].filter(Boolean).join(', '),
      testId: 'doctor-address',
    },
  ].filter((fact) => fact.value);

  return (
    <div className="grid gap-8 md:grid-cols-12 md:gap-12">
      <div className="overflow-hidden rounded-card bg-sand-100 md:col-span-5 md:self-start lg:col-span-4">
        <img
          src={imageUrl(image)}
          alt={`Dr. ${name}`}
          width={400}
          height={500}
          className={cx(
            'aspect-4/5 w-full object-cover max-sm:aspect-square',
            !available && 'opacity-60 grayscale',
          )}
        />
      </div>
      <div className="md:col-span-7 lg:col-span-8">
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="label text-teal-600" data-testid="doctor-speciality">
            {speciality}
          </span>
          <span
            className="flex items-center gap-2 text-sm text-ink-600"
            data-testid="doctor-availability"
          >
            <span
              aria-hidden="true"
              className={cx('size-2 rounded-full', available ? 'bg-success' : 'bg-ink-400')}
            />
            {available ? 'Available' : 'Not available'}
          </span>
        </p>
        <h1 className="heading-lg mt-3 text-h1" data-testid="doctor-name">
          Dr. {name}
        </h1>
        <p className="mt-3 text-ink-600" data-testid="doctor-degree">
          {degree}
        </p>

        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5 border-y border-sand-200 py-6">
          {facts.map(({ label, value, testId }) => (
            <div key={label}>
              <dt className="text-sm text-ink-600">{label}</dt>
              <dd className="mt-1 font-medium tabular-nums" data-testid={testId}>
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="heading-sm mt-8 text-h4">About</h2>
        <p
          className="mt-3 max-w-[65ch] whitespace-pre-line text-ink-600"
          data-testid="doctor-about"
        >
          {about}
        </p>
      </div>
    </div>
  );
}

function LoadError({ error, onRetry }) {
  // A malformed ID is a 400, which to a visitor is the same as a doctor who doesn't exist
  if ([400, 404].includes(error.response?.status)) {
    return (
      <StateMessage
        icon={UserRoundSearch}
        title="We couldn’t find that doctor"
        data-testid="doctor-not-found"
        action={
          <Button to="/doctors" data-testid="doctor-not-found-all">
            See all doctors
          </Button>
        }
      >
        The link may be old or mistyped.
      </StateMessage>
    );
  }
  return (
    <StateMessage
      icon={CloudOff}
      title="This profile didn’t load"
      data-testid="doctor-error"
      action={
        <Button variant="secondary" onClick={onRetry} data-testid="doctor-retry">
          Try again
        </Button>
      }
    >
      {errorMessage(error)}
    </StateMessage>
  );
}

export function DoctorDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const {
    data: doctor,
    error,
    isPending,
    refetch,
  } = useQuery({
    ...doctorQuery(id),
    // Coming from the list, the profile is already known and shows at once
    placeholderData: () =>
      queryClient.getQueryData(doctorsQuery.queryKey)?.find(({ _id }) => _id === id),
  });
  const { data: doctors } = useQuery(doctorsQuery);
  const related = doctor && doctors ? pickRelated(doctors, doctor) : [];

  return (
    <div className="container-page pt-24 pb-16 lg:pt-28 lg:pb-32">
      <Link
        to="/doctors"
        data-testid="doctor-back"
        className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-medium text-teal-800 hover:text-teal-600"
      >
        <ArrowLeft aria-hidden="true" size={20} strokeWidth={1.5} />
        All doctors
      </Link>

      {isPending && <ProfileSkeleton />}
      {error && !doctor && <LoadError error={error} onRetry={refetch} />}
      {doctor && (
        <>
          <DoctorProfile doctor={doctor} />

          <section aria-labelledby="booking-title" className="mt-16 lg:mt-24">
            <h2 id="booking-title" className="heading-lg mb-8 text-h2">
              {doctor.available ? 'Pick a time that suits you' : 'Booking is closed for now'}
            </h2>
            {doctor.available ? (
              <BookingPanel doctor={doctor} />
            ) : (
              <StateMessage
                icon={CalendarOff}
                title={`Dr. ${doctor.name} isn’t taking appointments`}
                data-testid="booking-unavailable"
                action={
                  <Button
                    to={specialityPath(doctor.speciality)}
                    data-testid="booking-unavailable-others"
                  >
                    See {doctor.speciality.toLowerCase()}s
                  </Button>
                }
              >
                Another {doctor.speciality.toLowerCase()} may have a time this week.
              </StateMessage>
            )}
          </section>

          {related.length > 0 && (
            <section aria-labelledby="related-title" className="mt-16 lg:mt-32">
              <h2 id="related-title" className="heading-lg mb-8 text-h2 lg:mb-12">
                More doctors to consider
              </h2>
              <DoctorGrid doctors={related} data-testid="related-doctors" />
            </section>
          )}
        </>
      )}
    </div>
  );
}
