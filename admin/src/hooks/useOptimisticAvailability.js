import { useToast } from '@site/components/ui/toast-context.js';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { errorMessage } from '../lib/api.js';

/**
 * Flips availability on screen at once, and back again if the API refuses.
 * @param {Array} queryKey cached data that holds the value
 * @param {(variables: object) => Promise} save sends the change
 * @param {(data: any, variables: object) => any} apply returns the cached data with the change
 */
export function useOptimisticAvailability({ queryKey, save, apply }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: save,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (data) => data && apply(data, variables));
      return { previous };
    },
    onSuccess: (_response, { name, available }) =>
      toast(`Dr. ${name} is now ${available ? 'available' : 'unavailable'}.`),
    onError: (error, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
      toast(errorMessage(error), { tone: 'error' });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
