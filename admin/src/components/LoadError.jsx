import { Button } from '@site/components/ui/Button.jsx';
import { StateMessage } from '@site/components/ui/StateMessage.jsx';
import { CloudOff } from 'lucide-react';
import { errorMessage } from '../lib/api.js';

export function LoadError({ title, error, onRetry, testId }) {
  return (
    <StateMessage
      icon={CloudOff}
      title={title}
      data-testid={testId}
      action={
        <Button variant="secondary" onClick={() => onRetry()} data-testid={`${testId}-retry`}>
          Try again
        </Button>
      }
    >
      {errorMessage(error)}
    </StateMessage>
  );
}
