import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import { doctorQuery } from '../../lib/queries.js';

const HOME_TITLE = 'MediSlot: your doctor, on your schedule';
const TITLES = {
  '/doctors': 'Find a doctor',
  '/login': 'Log in',
  '/register': 'Create your account',
  '/appointments': 'Your appointments',
  '/profile': 'Your profile',
};

/** Keeps the browser tab's title in step with the page. Renders nothing. */
export function PageTitle() {
  const path = useLocation().pathname.replace(/(.)\/$/, '$1');
  const doctorId = matchPath('/doctors/:id', path)?.params.id;
  // Shares the profile page's request, so this doesn't fetch anything extra
  const { data: doctor, isError } = useQuery({
    ...doctorQuery(doctorId),
    enabled: Boolean(doctorId),
  });

  let page = TITLES[path] ?? 'Page not found';
  if (doctorId) page = doctor ? `Dr. ${doctor.name}, ${doctor.speciality}` : 'Doctor';
  if (doctorId && isError) page = 'Doctor not found';
  const title = path === '/' ? HOME_TITLE : `${page} | MediSlot`;

  useEffect(() => {
    document.title = title;
  }, [title]);

  return null;
}
