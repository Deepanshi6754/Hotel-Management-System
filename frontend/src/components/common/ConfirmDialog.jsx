import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({
  isOpen,
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  loading = false,
  danger = true,
}) {
  return (
    <Modal isOpen={isOpen ?? open} onClose={onClose} title={title} size="sm">
      <p className="text-sm leading-relaxed text-[#475569]">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-2.5">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
