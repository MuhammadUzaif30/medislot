import { api } from './api.js';
import { meQuery } from './queries.js';
import { queryClient } from './query-client.js';
import { startSession } from './session.js';

async function openSession(path, values) {
  const { token, user } = (await api.post(path, values)).data.data;
  startSession(token);
  queryClient.setQueryData(meQuery.queryKey, user);
  return user;
}

export const logIn = (values) => openSession('/users/login', values);
export const registerAccount = (values) => openSession('/users/register', values);
