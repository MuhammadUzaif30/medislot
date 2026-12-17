import { queryOptions } from '@tanstack/react-query';
import { api } from './api.js';

const get = async (path, signal) => (await api.get(path, { signal })).data.data;

export const doctorsQuery = queryOptions({
  queryKey: ['doctors'],
  queryFn: async ({ signal }) => (await get('/doctors', signal)).doctors,
});

export const statsQuery = queryOptions({
  queryKey: ['stats'],
  queryFn: ({ signal }) => get('/stats', signal),
});
