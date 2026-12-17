import { QueryClient } from '@tanstack/react-query';
import { onSessionChange } from './session.js';

// Asking again won't change a 4xx answer, such as "not found" or "log in"
const shouldRetry = (failures, error) => failures < 1 && !(error.response?.status < 500);

// Staff act on this data, so every page opens with a fresh copy
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 0, retry: shouldRetry } },
});

// Everything here belongs to one account
onSessionChange(() => queryClient.clear());
