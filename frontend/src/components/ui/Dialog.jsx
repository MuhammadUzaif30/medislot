import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { cx } from '../../lib/cx.js';

const LAYOUTS = {
  center: 'm-auto w-[min(30rem,calc(100vw-2rem))] rounded-panel p-6 sm:p-8',
  top: 'mx-auto mt-0 mb-auto w-full max-w-none rounded-b-panel px-6 pt-4 pb-8',
};

/**
 * Modal built on the native <dialog>, which supplies the focus trap, Escape key and inert page.
 * Pressing the backdrop closes it.
 */
export function Dialog({
  open,
  onClose,
  title,
  hideTitle = false,
  layout = 'center',
  testId = 'dialog',
  children,
  footer,
}) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!open) return undefined;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-testid={testId}
      data-lenis-prevent
      className={cx(
        'dialog max-h-[calc(100dvh-2rem)] overflow-y-auto bg-sand-50 text-ink-900 shadow-lift',
        LAYOUTS[layout],
      )}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target !== ref.current) return;
        const box = ref.current.getBoundingClientRect();
        const inside =
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom;
        if (!inside) onClose();
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className={hideTitle ? 'sr-only' : 'heading-sm pt-1.5 text-h3'}>
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          data-testid={`${testId}-close`}
          className="-mr-2 ml-auto grid size-11 shrink-0 place-items-center rounded-control text-ink-600 transition hover:bg-sand-100 hover:text-ink-900"
        >
          <X aria-hidden="true" size={24} strokeWidth={1.5} />
        </button>
      </div>
      {children}
      {footer && <div className="mt-8 flex flex-wrap justify-end gap-3">{footer}</div>}
    </dialog>
  );
}
