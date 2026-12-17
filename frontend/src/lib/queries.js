import { queryOptions } from '@tanstack/react-query';
import { api } from './api.js';

/** First part of every query key that belongs to the logged-in patient. */
export const PRIVATE_KEY = 'private';

const get = async (path, signal, params) => (await api.get(path, { signal, params })).data.data;

export const doctorsQuery = queryOptions({
  queryKey: ['doctors'],
  queryFn: async ({ signal }) => (await get('/doctors', signal)).doctors,
});

export const statsQuery = queryOptions({
  queryKey: ['stats'],
  queryFn: ({ signal }) => get('/stats', signal),
});

export const doctorQuery = (id) =>
  queryOptions({
    queryKey: ['doctors', id],
    queryFn: async ({ signal }) => (await get(`/doctors/${id}`, signal)).doctor,
  });

/** Free slots go out of date quickly, so they are fetched again whenever a date is opened. */
export const slotsQuery = (id, date) =>
  queryOptions({
    queryKey: ['slots', id, date],
    queryFn: ({ signal }) => get(`/doctors/${id}/slots`, signal, { date }),
    staleTime: 0,
  });

export const meQuery = queryOptions({
  queryKey: [PRIVATE_KEY, 'me'],
  queryFn: async ({ signal }) => (await get('/users/me', signal)).user,
});

export const appointmentsQuery = queryOptions({
  queryKey: [PRIVATE_KEY, 'appointments'],
  queryFn: async ({ signal }) => (await get('/appointments/mine', signal)).appointments,
  staleTime: 0,
});
