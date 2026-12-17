import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout.jsx';
import { PasswordInput } from '../components/auth/PasswordInput.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormAlert } from '../components/ui/FormAlert.jsx';
import { Input } from '../components/ui/Input.jsx';
import { TextLink } from '../components/ui/TextLink.jsx';
import { useReturnTo } from '../hooks/useReturnTo.js';
import { useSession } from '../hooks/useSession.js';
import { showServerErrors } from '../lib/api.js';
import { logIn } from '../lib/auth.js';
import { loginSchema } from '../lib/validation.js';

function introFor(arrival) {
  if (arrival?.expired) return 'Your session ended. Log in again to carry on where you left off.';
  if (arrival?.from) return 'Log in to continue. We’ll take you straight back.';
  return 'See your appointments or book the next one.';
}

export function Login() {
  const { isLoggedIn } = useSession();
  const { arrival, returnTo } = useReturnTo('/appointments');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  });

  if (isLoggedIn) return <Navigate to={returnTo} replace />;

  const submit = handleSubmit((values) =>
    logIn(values).catch((error) => showServerErrors(error, setError)),
  );

  return (
    <AuthLayout
      title="Welcome back"
      intro={introFor(arrival)}
      footer={
        <>
          New to MediSlot?{' '}
          <TextLink to="/register" state={arrival} data-testid="login-register-link">
            Create an account
          </TextLink>
        </>
      }
    >
      <form noValidate onSubmit={submit} className="mt-8 grid gap-5" data-testid="login-form">
        {errors.root && <FormAlert data-testid="login-error">{errors.root.message}</FormAlert>}
        <Input
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          data-testid="login-email"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          data-testid="login-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={isSubmitting} className="mt-2" data-testid="login-submit">
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
}
