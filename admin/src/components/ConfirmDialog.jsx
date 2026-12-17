import { Button } from '@site/components/ui/Button.jsx';
import { Dialog } from '@site/components/ui/Dialog.jsx';

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  pending,
  title,
  confirmLabel,
  variant,
  testId,
  children,
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      testId={testId}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} data-testid="confirm-back">
            Go back
          </Button>
          <Button
            variant={variant}
            loading={pending}
            onClick={onConfirm}
            data-testid="confirm-submit"
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Dialog>
  );
}
