import { formatFee, formatLongDay } from '../../lib/format.js';
import { Button } from '../ui/Button.jsx';
import { Dialog } from '../ui/Dialog.jsx';

/** `appointment` stays set while the dialog fades out, so `open` is separate. */
export function CancelDialog({ appointment, open, pending, onClose, onConfirm }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Cancel this appointment?"
      testId="cancel-dialog"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} data-testid="cancel-keep">
            Keep it
          </Button>
          <Button
            variant="danger"
            loading={pending}
            onClick={onConfirm}
            data-testid="cancel-confirm"
          >
            Cancel appointment
          </Button>
        </>
      }
    >
      {appointment && (
        <div className="mt-3 grid gap-3 text-ink-600">
          <p>
            Dr. {appointment.docData.name}, {formatLongDay(appointment.slotDate)} at{' '}
            {appointment.slotTime}. The time will open up for someone else, and this can’t be
            undone.
          </p>
          {appointment.paymentStatus === 'paid' && (
            <p data-testid="cancel-refund-note">
              You paid {formatFee(appointment.amount)} online. MediSlot can’t refund it
              automatically, so please contact the clinic about your payment.
            </p>
          )}
        </div>
      )}
    </Dialog>
  );
}
