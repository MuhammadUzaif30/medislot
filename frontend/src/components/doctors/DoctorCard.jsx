import { Link } from 'react-router-dom';
import { imageUrl } from '../../lib/api.js';
import { cx } from '../../lib/cx.js';
import { formatFee, plural } from '../../lib/format.js';
import { Skeleton } from '../ui/Skeleton.jsx';

export function DoctorCard({ doctor }) {
  const { _id: id, name, speciality, experience, fees, available, image } = doctor;
  return (
    <Link
      to={`/doctors/${id}`}
      data-testid={`doctor-card-${id}`}
      className="group flex h-full flex-col rounded-image transition duration-320 ease-calm hover:-translate-y-1"
    >
      <div className="overflow-hidden rounded-image bg-sand-100">
        <img
          src={imageUrl(image)}
          alt={`Dr. ${name}`}
          width={400}
          height={500}
          loading="lazy"
          className={cx(
            'aspect-4/5 w-full object-cover transition duration-650 ease-calm group-hover:scale-[1.03]',
            !available && 'opacity-60 grayscale',
          )}
        />
      </div>
      <h3 className="heading-sm mt-4 text-lg leading-tight sm:text-h4">Dr. {name}</h3>
      <p className="mt-1 mb-3 text-sm text-ink-600">{speciality}</p>
      <p className="mt-auto flex flex-wrap justify-between gap-x-3 border-t border-sand-200 pt-3 text-sm tabular-nums">
        <span>{plural(experience, 'year')}</span>
        <span className="font-medium">{formatFee(fees)}</span>
      </p>
      <p className="mt-2 flex items-center gap-2 text-sm text-ink-600">
        <span
          aria-hidden="true"
          className={cx('size-2 rounded-full', available ? 'bg-success' : 'bg-ink-400')}
        />
        {available ? 'Available' : 'Not available'}
      </p>
    </Link>
  );
}

export function DoctorCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-4/5 w-full rounded-image" />
      <Skeleton className="mt-4 h-6 w-4/5 rounded-full" />
      <Skeleton className="mt-2 h-4 w-1/2 rounded-full" />
      <Skeleton className="mt-6 h-4 w-full rounded-full" />
    </div>
  );
}
