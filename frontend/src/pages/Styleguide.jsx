// Development only: every base component in one place, for visual checks. Not part of the build.
import { Inbox } from 'lucide-react';
import { useState } from 'react';
import { DoctorCardSkeleton } from '../components/doctors/DoctorCard.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Dialog } from '../components/ui/Dialog.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Select } from '../components/ui/Select.jsx';
import { StateMessage } from '../components/ui/StateMessage.jsx';
import { useToast } from '../components/ui/toast-context.js';

export function Styleguide() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <div className="container-page grid gap-12 pt-28 pb-16">
      <div className="grid gap-4">
        <h1 className="heading-lg text-h1">Heading one, 56</h1>
        <h2 className="heading-lg text-h2">
          Heading two, <em className="italic">40</em>
        </h2>
        <h3 className="heading-sm text-h3">Heading three, 28</h3>
        <p className="max-w-[65ch]">Body copy is Hanken Grotesk at 17 pixels with 1.6 leading.</p>
        <p className="label">Label, 13 uppercase</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {['primary', 'secondary', 'ghost', 'accent', 'danger'].map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
        <Button loading>Saving</Button>
        <Button disabled>Disabled</Button>
      </div>
      <div className="flex flex-wrap gap-3">
        {['booked', 'paid', 'cancelled', 'completed'].map((status) => (
          <Badge key={status} status={status} />
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <Input
          label="Email"
          placeholder="name@example.com"
          hint="We only use this to log you in."
        />
        <Input label="Phone" defaultValue="12345" error="Enter an 11-digit mobile number." />
        <Select label="Gender" defaultValue="female">
          <option value="female">Female</option>
          <option value="male">Male</option>
        </Select>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <Card>A card with soft, warm shadow.</Card>
        <StateMessage icon={Inbox} title="Nothing here yet" className="md:col-span-2">
          A short helpful line.
        </StateMessage>
        <DoctorCardSkeleton />
      </div>
      <div className="flex gap-3">
        <Button onClick={() => setOpen(true)} data-testid="styleguide-dialog-open">
          Open dialog
        </Button>
        <Button
          variant="secondary"
          data-testid="styleguide-toast"
          onClick={() => {
            toast('Your appointment is booked.');
            toast('That slot was just taken.', { tone: 'error' });
          }}
        >
          Show toasts
        </Button>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Cancel this appointment?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Cancel appointment
            </Button>
          </>
        }
      >
        <p className="mt-3 text-ink-600">The slot will be released for someone else.</p>
      </Dialog>
    </div>
  );
}
