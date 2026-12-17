import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Navigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout.jsx';
import { prepareBloom } from '../components/auth/bloom.js';
import { PasswordInput } from '../components/auth/PasswordInput.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormAlert } from '../components/ui/FormAlert.jsx';
import { Input } from '../components/ui/Input.jsx';
import { TextLink } from '../components/ui/TextLink.jsx';
import { useToast } from '../components/ui/toast-context.js';
import { useCompletedFields } from '../hooks/useCompletedFields.js';
import { useReturnTo } from '../hooks/useReturnTo.js';
import { useSession } from '../hooks/useSession.js';
import { showServerErrors } from '../lib/api.js';
import { registerAccount } from '../lib/auth.js';
import { email, name, password, registerSchema } from '../lib/validation.js';

const RULES = { name, email, password };

/** The scene greets people by first name as they type it. */
function headlineFor(done, fullName) {
  const [hasName] = done;
  if (done.every(Boolean)) return 'Everything in its *slot.*';
  if (!hasName) return 'Let’s find you *a slot.*';
  const [firstName] = fullName.trim().split(/\s+/);
  return firstName.length <= 12 ? `Nice to meet you, *${firstName}.*` : 'Nice to *meet you.*';
}

export function Register() {
  const toast = useToast();
  const { isLoggedIn } = useSession();
  const { arrival, returnTo } = useReturnTo('/doctors');
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '' },
  });

  const done = useCompletedFields(control, RULES);
  const fullName = useWatch({ control, name: 'name' });

  if (isLoggedIn) return <Navigate to={returnTo} replace />;

  const submit = handleSubmit(async (values) => {
    const bloom = prepareBloom();
    try {
      await registerAccount(values);
      bloom();
      toast('Your account is ready.');
    } catch (error) {
      showServerErrors(error, setError);
    }
  });

  return (
    <AuthLayout
      title="Create your account"
      intro="One account for every booking. It takes about a minute."
      done={done}
      failed={Boolean(errors.root)}
      headline={headlineFor(done, fullName)}
      footer={
        <>
          Already have an account?{' '}
          <TextLink to="/login" state={arrival} data-testid="register-login-link">
            Log in
          </TextLink>
        </>
      }
    >
      <form noValidate onSubmit={submit} className="mt-8 grid gap-5" data-testid="register-form">
        {errors.root && <FormAlert data-testid="register-error">{errors.root.message}</FormAlert>}
        <Input
          id="register-name"
          label="Full name"
          autoComplete="name"
          data-testid="register-name"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          data-testid="register-email"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          id="register-password"
          autoComplete="new-password"
          data-testid="register-password"
          hint="At least 8 characters, with a letter and a number."
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={isSubmitting} className="mt-2" data-testid="register-submit">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
