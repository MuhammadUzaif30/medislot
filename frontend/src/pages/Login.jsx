import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout.jsx';
import { prepareBloom } from '../components/auth/bloom.js';
import { PasswordInput } from '../components/auth/PasswordInput.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormAlert } from '../components/ui/FormAlert.jsx';
import { Input } from '../components/ui/Input.jsx';
import { TextLink } from '../components/ui/TextLink.jsx';
import { useCompletedFields } from '../hooks/useCompletedFields.js';
import { useReturnTo } from '../hooks/useReturnTo.js';
import { useSession } from '../hooks/useSession.js';
import { showServerErrors } from '../lib/api.js';
import { logIn } from '../lib/auth.js';
import { email, loginSchema, password } from '../lib/validation.js';

function introFor(arrival) {
  if (arrival?.expired) return 'Your session ended. Log in again to carry on where you left off.';
  if (arrival?.from) return 'Log in to continue. We’ll take you straight back.';
  return 'See your appointments or book the next one.';
}

const RULES = { email, password };
// What the scene says after 0, 1 and 2 completed fields
const HEADLINES = ['Your week is *waiting.*', 'Nearly *there.*', 'Everything in its *slot.*'];

export function Login() {
  const { isLoggedIn } = useSession();
  const { arrival, returnTo } = useReturnTo('/appointments');
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  });

  const done = useCompletedFields(control, RULES);

  if (isLoggedIn) return <Navigate to={returnTo} replace />;

  const submit = handleSubmit(async (values) => {
    const bloom = prepareBloom();
    try {
      await logIn(values);
      bloom();
    } catch (error) {
      showServerErrors(error, setError);
    }
  });

  return (
    <AuthLayout
      title="Welcome back"
      intro={introFor(arrival)}
      done={done}
      failed={Boolean(errors.root)}
      headline={HEADLINES[done.filter(Boolean).length]}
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
