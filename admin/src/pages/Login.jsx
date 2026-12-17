import { zodResolver } from '@hookform/resolvers/zod';
import { PasswordInput } from '@site/components/auth/PasswordInput.jsx';
import { Logo } from '@site/components/layout/Logo.jsx';
import { Button } from '@site/components/ui/Button.jsx';
import { FormAlert } from '@site/components/ui/FormAlert.jsx';
import { Input } from '@site/components/ui/Input.jsx';
import { cx } from '@site/lib/cx.js';
import { DURATION, EASE } from '@site/lib/motion.js';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/useSession.js';
import { api, showServerErrors } from '../lib/api.js';
import { homeOf } from '../lib/nav.js';
import { startSession } from '../lib/session.js';
import { loginSchema } from '../lib/validation.js';

const ROLES = [
  { value: 'admin', label: 'Admin', intro: 'Manage doctors and every appointment.' },
  { value: 'doctor', label: 'Doctor', intro: 'See your week and look after your bookings.' },
];

function RoleSwitch({ value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Log in as</legend>
      <div className="grid grid-cols-2 rounded-control bg-sand-100 p-1">
        {ROLES.map((role) => (
          <label
            key={role.value}
            className={cx(
              'relative flex h-11 cursor-pointer items-center justify-center rounded-control font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-teal-600',
              value === role.value ? 'text-sand-50' : 'text-ink-900',
            )}
          >
            <input
              type="radio"
              name="role"
              value={role.value}
              checked={value === role.value}
              onChange={() => onChange(role.value)}
              data-testid={`login-role-${role.value}`}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {value === role.value && (
              <motion.span
                layoutId="login-role"
                transition={{ duration: DURATION.base, ease: EASE }}
                className="pointer-events-none absolute inset-0 rounded-control bg-teal-800"
              />
            )}
            <span className="pointer-events-none relative">{role.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Login() {
  const session = useSession();
  const { state } = useLocation();
  // Someone sent here from a doctor page most likely wants to log in as a doctor
  const [role, setRole] = useState(() => (state?.from?.startsWith('/doctor') ? 'doctor' : 'admin'));
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    document.title = 'Log in | MediSlot panel';
  }, []);

  if (session.role) {
    const home = homeOf(session.role);
    const cameFromOwnPage = state?.from === home || state?.from?.startsWith(`${home}/`);
    return <Navigate to={cameFromOwnPage ? state.from : home} replace />;
  }

  const submit = handleSubmit(async (values) => {
    try {
      const response = await api.post(`/${role}/login`, values);
      startSession(response.data.data.token);
    } catch (error) {
      showServerErrors(error, setError);
    }
  });

  return (
    <main className="grid min-h-svh md:grid-cols-[2fr_3fr]">
      <div className="on-dark flex flex-col justify-between gap-10 bg-teal-950 p-6 text-sand-50 md:p-10 lg:p-14">
        <Logo onDark />
        <p className="heading-lg max-w-[12ch] text-h2 md:text-h1">
          The working side of <em className="text-teal-300 italic">MediSlot</em>
        </p>
        <p className="hidden max-w-[34ch] text-sand-200 md:block">
          For clinic staff only. Patients book on the MediSlot website.
        </p>
      </div>

      <div className="flex justify-center px-6 py-12 md:items-center lg:px-12">
        <div className="w-full max-w-md">
          <h1 className="heading-lg text-h2">Log in to the panel</h1>
          <p className="mt-3 text-ink-600">
            {session.expired
              ? 'Your session ended. Log in again to carry on.'
              : ROLES.find(({ value }) => value === role).intro}
          </p>
          <form noValidate onSubmit={submit} className="mt-8 grid gap-5" data-testid="login-form">
            <RoleSwitch
              value={role}
              onChange={(next) => {
                setRole(next);
                clearErrors('root');
              }}
            />
            {errors.root && <FormAlert data-testid="login-error">{errors.root.message}</FormAlert>}
            <Input
              id="login-email"
              label="Email"
              type="email"
              autoComplete="username"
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
            <Button
              type="submit"
              loading={isSubmitting}
              className="mt-2"
              data-testid="login-submit"
            >
              Log in
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
