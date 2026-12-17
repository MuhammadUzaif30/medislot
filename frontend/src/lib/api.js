import axios from 'axios';
import { endSession, getSession } from './session.js';

const API_ORIGIN = import.meta.env.VITE_API_URL ?? '';

export const api = axios.create({ baseURL: `${API_ORIGIN}/api`, timeout: 15_000 });

api.interceptors.request.use((config) => {
  const { token } = getSession();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  const { token } = getSession();
  // Only the token that was refused is dropped, not one from a login that finished meanwhile
  const refused = token && error.config?.headers?.get('Authorization') === `Bearer ${token}`;
  if (error.response?.status === 401 && refused) endSession('expiry');
  return Promise.reject(error);
});

/** The API's message when there is one, otherwise a plain explanation of what went wrong. */
export function errorMessage(error) {
  return (
    error?.response?.data?.message ??
    'We couldn’t reach MediSlot. Check your connection and try again.'
  );
}

/** Uploaded images have relative URLs; Cloudinary ones are already absolute. */
export const imageUrl = (path) => (path?.startsWith('/') ? `${API_ORIGIN}${path}` : path);

/** Puts the API's field errors next to their inputs, or a general message in `root`. */
export function showServerErrors(error, setError) {
  const fields = Object.entries(error?.response?.data?.errors ?? {});
  if (fields.length === 0) setError('root', { message: errorMessage(error) });
  fields.forEach(([name, message], index) => {
    setError(name, { message }, { shouldFocus: index === 0 });
  });
}
