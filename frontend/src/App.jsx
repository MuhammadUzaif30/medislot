import { lazy, Suspense } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './components/auth/RequireAuth.jsx';
import { Layout } from './components/layout/Layout.jsx';
import { PageTitle } from './components/layout/PageTitle.jsx';
import { Landing } from './pages/Landing.jsx';
import { NotFound } from './pages/NotFound.jsx';

// Loaded on demand, so the landing page doesn't carry the code of every other page
const page = (load, name) => lazy(() => load().then((module) => ({ default: module[name] })));
const Doctors = page(() => import('./pages/Doctors.jsx'), 'Doctors');
const DoctorDetail = page(() => import('./pages/DoctorDetail.jsx'), 'DoctorDetail');
const Login = page(() => import('./pages/Login.jsx'), 'Login');
const Register = page(() => import('./pages/Register.jsx'), 'Register');
const Appointments = page(() => import('./pages/Appointments.jsx'), 'Appointments');
const Profile = page(() => import('./pages/Profile.jsx'), 'Profile');
const Styleguide =
  import.meta.env.DEV && page(() => import('./pages/Styleguide.jsx'), 'Styleguide');

/** Keeps the footer below the fold while a page's code arrives. */
const LazyPages = () => (
  <Suspense fallback={<div className="min-h-svh" />}>
    <Outlet />
  </Suspense>
);

export function App() {
  return (
    <>
      <PageTitle />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Landing />} />
          <Route element={<LazyPages />}>
            <Route path="doctors" element={<Doctors />} />
            <Route path="doctors/:id" element={<DoctorDetail />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route element={<RequireAuth />}>
              <Route path="appointments" element={<Appointments />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            {Styleguide && <Route path="styleguide" element={<Styleguide />} />}
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
