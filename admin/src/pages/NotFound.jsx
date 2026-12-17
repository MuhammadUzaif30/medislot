import { Button } from '@site/components/ui/Button.jsx';
import { StateMessage } from '@site/components/ui/StateMessage.jsx';
import { Compass } from 'lucide-react';

export function NotFound() {
  return (
    <StateMessage
      icon={Compass}
      title="There’s no page at this address"
      data-testid="not-found"
      action={
        <Button to="/" data-testid="not-found-home">
          Go to the dashboard
        </Button>
      }
    >
      The link may be old or mistyped.
    </StateMessage>
  );
}
