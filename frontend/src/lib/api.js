import axios from 'axios';

const API_ORIGIN = import.meta.env.VITE_API_URL ?? '';

export const api = axios.create({ baseURL: `${API_ORIGIN}/api`, timeout: 15_000 });

/** The API's message when there is one, otherwise a plain explanation of what went wrong. */
export function errorMessage(error) {
  return (
    error?.response?.data?.message ??
    'We couldn’t reach MediSlot. Check your connection and try again.'
  );
}

/** Uploaded images have relative URLs; Cloudinary ones are already absolute. */
export const imageUrl = (path) => (path?.startsWith('/') ? `${API_ORIGIN}${path}` : path);
