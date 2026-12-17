import { zodResolver } from '@hookform/resolvers/zod';
import { PasswordInput } from '@site/components/auth/PasswordInput.jsx';
import { Button } from '@site/components/ui/Button.jsx';
import { FormAlert } from '@site/components/ui/FormAlert.jsx';
import { Input } from '@site/components/ui/Input.jsx';
import { Select } from '@site/components/ui/Select.jsx';
import { useToast } from '@site/components/ui/toast-context.js';
import { SPECIALITIES } from '@site/lib/specialities.js';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { ImageDropzone } from '../components/ImageDropzone.jsx';
import { Textarea } from '../components/Textarea.jsx';
import { api, showServerErrors } from '../lib/api.js';
import { ABOUT_MAX, doctorSchema } from '../lib/validation.js';

const EMPTY = {
  image: null,
  name: '',
  email: '',
  password: '',
  speciality: '',
  degree: '',
  experience: '',
  fees: '',
  address: { line1: '', line2: '' },
  about: '',
};

export function AddDoctor() {
  const toast = useToast();
  const navigate = useNavigate();
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(doctorSchema), mode: 'onTouched', defaultValues: EMPTY });
  const image = useWatch({ control, name: 'image' });
  const about = useWatch({ control, name: 'about' });

  const submit = handleSubmit(async (values) => {
    try {
      await api.postForm('/admin/doctors', values);
      toast(`Dr. ${values.name} was added.`);
      navigate('/admin/doctors');
    } catch (error) {
      showServerErrors(error, setError);
    }
  });

  const field = (name, testId = name) => ({
    id: `add-doctor-${testId}`,
    'data-testid': `add-doctor-${testId}`,
    error: errors[name]?.message,
    ...register(name),
  });

  return (
    <form
      noValidate
      onSubmit={submit}
      data-testid="add-doctor-form"
      className="grid gap-8 md:grid-cols-[14rem_1fr] lg:grid-cols-[18rem_1fr] lg:gap-12"
    >
      <div className="max-md:max-w-56">
        <ImageDropzone
          file={image}
          error={errors.image?.message}
          onChange={(file) => setValue('image', file, { shouldValidate: true })}
        />
      </div>

      <div className="grid gap-x-5 gap-y-5 self-start sm:grid-cols-2">
        {errors.root && (
          <FormAlert className="sm:col-span-2" data-testid="add-doctor-error">
            {errors.root.message}
          </FormAlert>
        )}
        <h2 className="heading-sm text-h4 sm:col-span-2">Account</h2>
        <Input
          label="Full name"
          hint="Without “Dr.”, which is added for you."
          autoComplete="off"
          className="sm:col-span-2"
          {...field('name')}
        />
        <Input label="Email" type="email" autoComplete="off" {...field('email')} />
        <PasswordInput
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          {...field('password')}
        />

        <h2 className="heading-sm mt-4 text-h4 sm:col-span-2">Practice</h2>
        <Select label="Speciality" {...field('speciality')}>
          <option value="" disabled>
            Choose one
          </option>
          {SPECIALITIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Select>
        <Input label="Degree" placeholder="MBBS, FCPS (Medicine)" {...field('degree')} />
        <Input label="Years of experience" inputMode="numeric" {...field('experience')} />
        <Input label="Fee per visit (PKR)" inputMode="numeric" {...field('fees')} />
        <Input
          label="Clinic address line 1"
          {...field('address.line1', 'address-line1')}
          error={errors.address?.line1?.message}
        />
        <Input
          label="Clinic address line 2 (optional)"
          {...field('address.line2', 'address-line2')}
          error={errors.address?.line2?.message}
        />
        <Textarea
          label="About"
          hint={`What they treat and how they work. ${about.length} of ${ABOUT_MAX} characters.`}
          className="sm:col-span-2"
          {...field('about')}
        />

        <div className="mt-2 flex flex-wrap gap-3 border-t border-sand-200 pt-6 sm:col-span-2">
          <Button type="submit" loading={isSubmitting} data-testid="add-doctor-submit">
            Add doctor
          </Button>
          <Button to="/admin/doctors" variant="ghost" data-testid="add-doctor-cancel">
            Discard
          </Button>
        </div>
      </div>
    </form>
  );
}
