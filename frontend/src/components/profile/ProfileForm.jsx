import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { api, imageUrl, showServerErrors } from '../../lib/api.js';
import { meQuery } from '../../lib/queries.js';
import { dobRange, GENDERS, profileSchema } from '../../lib/validation.js';
import { Button } from '../ui/Button.jsx';
import { FormAlert } from '../ui/FormAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { useToast } from '../ui/toast-context.js';
import { AvatarField } from './AvatarField.jsx';

export function ProfileForm({ user, onDone }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [image, setImage] = useState(null);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: {
      name: user.name,
      phone: user.phone,
      gender: user.gender,
      dob: user.dob?.slice(0, 10) ?? '',
      address: { line1: user.address.line1, line2: user.address.line2 },
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      // Sent as a multipart form, because it may carry the photo
      const response = await api.putForm('/users/me', { ...values, ...(image && { image }) });
      queryClient.setQueryData(meQuery.queryKey, response.data.data.user);
      toast('Profile updated.');
      onDone();
    } catch (error) {
      showServerErrors(error, setError);
    }
  });

  const dob = dobRange();

  return (
    <form noValidate onSubmit={submit} data-testid="profile-form" className="grid gap-8">
      {errors.root && <FormAlert data-testid="profile-error">{errors.root.message}</FormAlert>}
      <AvatarField
        currentUrl={imageUrl(user.image)}
        error={errors.image?.message}
        onChange={setImage}
        onProblem={(message) => (message ? setError('image', { message }) : clearErrors('image'))}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          id="profile-name"
          label="Full name"
          autoComplete="name"
          data-testid="profile-name"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          id="profile-email"
          label="Email"
          value={user.email}
          readOnly
          disabled
          hint="You log in with this, so it can’t be changed."
          data-testid="profile-email"
        />
        <Input
          id="profile-phone"
          label="Mobile number"
          type="tel"
          autoComplete="tel-national"
          placeholder="03001234567"
          data-testid="profile-phone"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Select
          id="profile-gender"
          label="Gender"
          data-testid="profile-gender"
          error={errors.gender?.message}
          {...register('gender')}
        >
          {Object.entries(GENDERS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Input
          id="profile-dob"
          label="Date of birth"
          type="date"
          min={dob.min}
          max={dob.max}
          autoComplete="bday"
          data-testid="profile-dob"
          error={errors.dob?.message}
          {...register('dob')}
        />
        <Input
          id="profile-address-line1"
          label="Address line 1"
          autoComplete="address-line1"
          className="sm:col-start-1"
          data-testid="profile-address-line1"
          error={errors.address?.line1?.message}
          {...register('address.line1')}
        />
        <Input
          id="profile-address-line2"
          label="Address line 2"
          autoComplete="address-line2"
          data-testid="profile-address-line2"
          error={errors.address?.line2?.message}
          {...register('address.line2')}
        />
      </div>

      <div className="flex flex-wrap gap-3 border-t border-sand-200 pt-6">
        <Button type="submit" loading={isSubmitting} data-testid="profile-save">
          Save changes
        </Button>
        <Button
          variant="ghost"
          disabled={isSubmitting}
          onClick={onDone}
          data-testid="profile-cancel"
        >
          Discard
        </Button>
      </div>
    </form>
  );
}
