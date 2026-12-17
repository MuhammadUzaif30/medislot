import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@site/components/ui/Button.jsx';
import { FormAlert } from '@site/components/ui/FormAlert.jsx';
import { Input } from '@site/components/ui/Input.jsx';
import { Skeleton } from '@site/components/ui/Skeleton.jsx';
import { useToast } from '@site/components/ui/toast-context.js';
import { plural } from '@site/lib/format.js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { LoadError } from '../components/LoadError.jsx';
import { Switch } from '../components/Switch.jsx';
import { Textarea } from '../components/Textarea.jsx';
import { useOptimisticAvailability } from '../hooks/useOptimisticAvailability.js';
import { api, imageUrl, showServerErrors } from '../lib/api.js';
import { profileQuery } from '../lib/queries.js';
import { ABOUT_MAX, profileSchema } from '../lib/validation.js';

const editable = ({ fees, address, about }) => ({
  fees: String(fees),
  address: { line1: address.line1, line2: address.line2 },
  about,
});

function Identity({ doctor }) {
  const availability = useOptimisticAvailability({
    queryKey: profileQuery.queryKey,
    save: ({ available }) => api.put('/doctor/me', { available }),
    apply: (profile, { available }) => ({ ...profile, available }),
  });

  return (
    <div className="max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-5">
      <img
        src={imageUrl(doctor.image)}
        alt={`Dr. ${doctor.name}`}
        width={400}
        height={500}
        className="aspect-4/5 w-full rounded-card bg-sand-100 object-cover max-md:w-24"
      />
      <div className="min-w-0 max-md:flex-1">
        <h2 className="heading-sm text-h4 md:mt-5" data-testid="profile-name">
          Dr. {doctor.name}
        </h2>
        <p className="mt-1 text-sm text-ink-600">{doctor.speciality}</p>
        <p className="text-sm text-ink-600">
          {doctor.degree}, {plural(doctor.experience, 'year')}
        </p>
        <p className="text-sm break-all text-ink-600" data-testid="profile-email">
          {doctor.email}
        </p>
      </div>
      <div className="mt-4 border-t border-sand-200 pt-3 max-md:w-full">
        <Switch
          checked={doctor.available}
          onChange={(available) => availability.mutate({ name: doctor.name, available })}
          label="Taking bookings"
          data-testid="profile-available"
        >
          {doctor.available ? 'Taking bookings' : 'Not taking bookings'}
        </Switch>
        <p className="mt-1 text-sm text-ink-600">
          When this is off, patients can’t book you. Existing appointments stay.
        </p>
      </div>
    </div>
  );
}

function DetailsForm({ doctor }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: editable(doctor),
  });
  const about = useWatch({ control, name: 'about' });

  const submit = handleSubmit(async (values) => {
    try {
      const { doctor: saved } = (await api.put('/doctor/me', values)).data.data;
      queryClient.setQueryData(profileQuery.queryKey, saved);
      reset(editable(saved));
      toast('Profile updated.');
    } catch (error) {
      showServerErrors(error, setError);
    }
  });

  return (
    <form
      noValidate
      onSubmit={submit}
      data-testid="profile-form"
      className="grid gap-5 self-start sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <h2 className="heading-sm text-h4">What patients see</h2>
        <p className="mt-1 text-sm text-ink-600">
          A new fee applies to new bookings only. An administrator can change the rest.
        </p>
      </div>
      {errors.root && (
        <FormAlert className="sm:col-span-2" data-testid="profile-error">
          {errors.root.message}
        </FormAlert>
      )}
      <Input
        id="profile-fees"
        label="Fee per visit (PKR)"
        inputMode="numeric"
        data-testid="profile-fees"
        error={errors.fees?.message}
        {...register('fees')}
      />
      <Input
        id="profile-address-line1"
        label="Clinic address line 1"
        className="sm:col-start-1"
        data-testid="profile-address-line1"
        error={errors.address?.line1?.message}
        {...register('address.line1')}
      />
      <Input
        id="profile-address-line2"
        label="Clinic address line 2"
        data-testid="profile-address-line2"
        error={errors.address?.line2?.message}
        {...register('address.line2')}
      />
      <Textarea
        id="profile-about"
        label="About"
        hint={`${about.length} of ${ABOUT_MAX} characters.`}
        className="sm:col-span-2"
        data-testid="profile-about"
        error={errors.about?.message}
        {...register('about')}
      />
      <div className="flex flex-wrap gap-3 border-t border-sand-200 pt-6 sm:col-span-2">
        <Button type="submit" loading={isSubmitting} data-testid="profile-save">
          Save changes
        </Button>
        {isDirty && (
          <Button variant="ghost" onClick={() => reset()} data-testid="profile-discard">
            Discard
          </Button>
        )}
      </div>
    </form>
  );
}

export function Profile() {
  const { data: doctor, error, isPending, refetch } = useQuery(profileQuery);

  if (!isPending && !doctor) {
    return (
      <LoadError
        title="Your profile didn’t load"
        error={error}
        onRetry={refetch}
        testId="profile-load-error"
      />
    );
  }
  return (
    <div
      className="grid gap-10 md:grid-cols-[14rem_1fr] lg:grid-cols-[16rem_1fr] lg:gap-14"
      {...(isPending && { role: 'status', 'aria-label': 'Loading your profile' })}
    >
      {isPending ? (
        <>
          <Skeleton className="aspect-4/5 w-full rounded-card max-md:w-24" />
          <Skeleton className="h-96 w-full rounded-control" />
        </>
      ) : (
        <>
          <Identity doctor={doctor} />
          <DetailsForm doctor={doctor} />
        </>
      )}
    </div>
  );
}
