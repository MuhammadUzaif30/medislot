import { queryOptions } from '@tanstack/react-query';
import { api } from './api.js';

const get = async (path, signal) => (await api.get(path, { signal })).data.data;

// Both roles have the same routes under their own prefix: /admin/… and /doctor/…
export const dashboardQuery = (role) =>
  queryOptions({
    queryKey: ['dashboard', role],
    queryFn: ({ signal }) => get(`/${role}/dashboard`, signal),
  });

export const appointmentsQuery = (role) =>
  queryOptions({
    queryKey: ['appointments', role],
    queryFn: async ({ signal }) => (await get(`/${role}/appointments`, signal)).appointments,
  });

export const doctorsQuery = queryOptions({
  queryKey: ['doctors'],
  queryFn: async ({ signal }) => (await get('/admin/doctors', signal)).doctors,
});

export const profileQuery = queryOptions({
  queryKey: ['profile'],
  queryFn: async ({ signal }) => (await get('/doctor/me', signal)).doctor,
});
