import { CalendarDays, LayoutDashboard, Stethoscope, UserRound } from 'lucide-react';

/** Sidebar links for each role. The first one is that role's home page. */
export const NAV = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, testId: 'nav-dashboard' },
    { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope, testId: 'nav-doctors' },
    {
      to: '/admin/appointments',
      label: 'Appointments',
      icon: CalendarDays,
      testId: 'nav-appointments',
    },
  ],
  doctor: [
    { to: '/doctor', label: 'Dashboard', icon: LayoutDashboard, testId: 'nav-dashboard' },
    {
      to: '/doctor/appointments',
      label: 'My appointments',
      icon: CalendarDays,
      testId: 'nav-appointments',
    },
    { to: '/doctor/profile', label: 'Profile', icon: UserRound, testId: 'nav-profile' },
  ],
};

export const homeOf = (role) => NAV[role][0].to;

const TITLES = { '/admin/doctors/new': 'Add a doctor' };

export const titleOf = (role, pathname) =>
  TITLES[pathname] ?? NAV[role].find(({ to }) => to === pathname)?.label ?? 'Page not found';
