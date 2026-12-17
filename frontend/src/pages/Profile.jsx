import { useQuery } from '@tanstack/react-query';
import { CloudOff } from 'lucide-react';
import { useState } from 'react';
import { ProfileForm } from '../components/profile/ProfileForm.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { StateMessage } from '../components/ui/StateMessage.jsx';
import { errorMessage, imageUrl } from '../lib/api.js';
import { formatDate } from '../lib/format.js';
import { meQuery } from '../lib/queries.js';
import { GENDERS } from '../lib/validation.js';

function ProfileDetails({ user, onEdit }) {
  const rows = [
    { label: 'Mobile number', value: user.phone, testId: 'profile-view-phone' },
    { label: 'Gender', value: GENDERS[user.gender], testId: 'profile-view-gender' },
    {
      label: 'Date of birth',
      value: user.dob && formatDate(user.dob),
      testId: 'profile-view-dob',
    },
    {
      label: 'Address',
      value: [user.address.line1, user.address.line2].filter(Boolean).join(', '),
      testId: 'profile-view-address',
    },
  ];

  return (
    <div data-testid="profile-view">
      <div className="flex flex-wrap items-center gap-6">
        <img
          src={imageUrl(user.image)}
          alt="Your profile photo"
          data-testid="profile-view-image"
          className="size-28 rounded-full bg-teal-50 object-cover"
        />
        <div className="min-w-0">
          <h2 className="heading-sm text-h3 break-words" data-testid="profile-view-name">
            {user.name}
          </h2>
          <p className="mt-1 break-all text-ink-600" data-testid="profile-view-email">
            {user.email}
          </p>
        </div>
      </div>
      <dl className="mt-10 border-t border-sand-200">
        {rows.map(({ label, value, testId }) => (
          <div
            key={label}
            className="grid gap-x-6 gap-y-1 border-b border-sand-200 py-4 sm:grid-cols-[12rem_1fr]"
          >
            <dt className="text-ink-600">{label}</dt>
            <dd data-testid={testId} className="break-words">
              {value || <span className="text-ink-600">Not added yet</span>}
            </dd>
          </div>
        ))}
      </dl>
      <Button className="mt-8" onClick={onEdit} data-testid="profile-edit">
        Edit profile
      </Button>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading your profile">
      <div className="flex items-center gap-6">
        <Skeleton className="size-28 shrink-0 rounded-full" />
        <div className="grow">
          <Skeleton className="h-7 w-44 max-w-full rounded-full" />
          <Skeleton className="mt-3 h-4 w-56 max-w-full rounded-full" />
        </div>
      </div>
      <Skeleton className="mt-10 h-56 w-full rounded-control" />
    </div>
  );
}

export function Profile() {
  const { data: user, error, isPending, refetch } = useQuery(meQuery);
  const [editing, setEditing] = useState(false);

  return (
    <div className="container-page pt-28 pb-16 lg:pt-36 lg:pb-32">
      <div className="mx-auto max-w-3xl">
        <h1 className="heading-lg text-h1">Your profile</h1>
        <p className="mt-4 mb-10 max-w-[50ch] text-ink-600 lg:mb-14">
          Your name, email and photo go with each booking, so the doctor knows who to expect.
        </p>

        {isPending && <ProfileSkeleton />}
        {error && !user && (
          <StateMessage
            icon={CloudOff}
            title="Your profile didn’t load"
            data-testid="profile-load-error"
            action={
              <Button variant="secondary" onClick={() => refetch()} data-testid="profile-retry">
                Try again
              </Button>
            }
          >
            {errorMessage(error)}
          </StateMessage>
        )}
        {user &&
          (editing ? (
            <ProfileForm user={user} onDone={() => setEditing(false)} />
          ) : (
            <ProfileDetails user={user} onEdit={() => setEditing(true)} />
          ))}
      </div>
    </div>
  );
}
