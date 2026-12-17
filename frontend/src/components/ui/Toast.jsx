import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import { DURATION, EASE } from '../../lib/motion.js';
import { ToastContext } from './toast-context.js';

const DISMISS_AFTER_MS = 4000;

const TONES = {
  success: { icon: CircleCheck, border: 'border-l-teal-600', iconColour: 'text-teal-600' },
  error: { icon: CircleAlert, border: 'border-l-danger', iconColour: 'text-danger' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (message, { tone = 'success' } = {}) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((current) => [...current, { id, message, tone }]);
      setTimeout(() => dismiss(id), DISMISS_AFTER_MS);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        role="status"
        data-testid="toast-region"
        className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6 sm:left-auto"
      >
        <AnimatePresence>
          {toasts.map(({ id, message, tone }) => {
            const { icon: Icon, border, iconColour } = TONES[tone];
            return (
              <motion.div
                key={id}
                layout="position"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.base, ease: EASE }}
                data-testid={`toast-${tone}`}
                className={cx(
                  'pointer-events-auto flex w-full items-start gap-3 rounded-control border border-l-4 border-sand-200 bg-sand-50 py-3 pr-2 pl-4 shadow-lift sm:w-96',
                  border,
                )}
              >
                <Icon
                  aria-hidden="true"
                  size={20}
                  strokeWidth={1.5}
                  className={cx('mt-1 shrink-0', iconColour)}
                />
                <p className="grow py-0.5 text-sm">{message}</p>
                <button
                  type="button"
                  aria-label="Dismiss message"
                  data-testid="toast-dismiss"
                  onClick={() => dismiss(id)}
                  className="grid size-8 shrink-0 place-items-center rounded-control text-ink-600 transition hover:bg-sand-100"
                >
                  <X aria-hidden="true" size={16} strokeWidth={1.5} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
