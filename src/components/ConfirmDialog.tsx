import { useEffect, useRef } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Native modal <dialog>: Esc and the Cancel button both call onCancel. */
export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onCancel} aria-labelledby="confirm-title" className="nexo-dialog w-[360px]">
      <div className="p-6">
        <h2 id="confirm-title" className="text-[16px] font-semibold text-ink">
          {title}
        </h2>
        <p className="mt-1.5 text-[13px] text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="nexo-transition h-9 rounded-lg px-4 text-[13px] font-semibold text-ink hover:bg-hover"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="nexo-transition h-9 rounded-lg bg-danger px-4 text-[13px] font-semibold text-white hover:opacity-90"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
