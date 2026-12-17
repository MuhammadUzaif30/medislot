import { useToast } from '../components/ui/toast-context.js';
import { endSession } from '../lib/session.js';

export function useLogOut() {
  const toast = useToast();
  return () => {
    endSession('user');
    toast('You’re logged out.');
  };
}
