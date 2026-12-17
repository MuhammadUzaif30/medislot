import { QueryClient } from '@tanstack/react-query';
import { PRIVATE_KEY } from './queries.js';
import { onSessionChange } from './session.js';

// Asking again won't change a 4xx answer, such as "not found" or "log in"
const shouldRetry = (failures, error) => failures < 1 && !(error.response?.status < 500);

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: shouldRetry } },
});

// One patient must never see another's cached data
onSessionChange(({ token }) => {
  if (token) queryClient.resetQueries({ queryKey: [PRIVATE_KEY] });
  else queryClient.removeQueries({ queryKey: [PRIVATE_KEY] });
});
