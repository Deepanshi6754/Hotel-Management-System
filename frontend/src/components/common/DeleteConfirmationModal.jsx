import Modal from './Modal';
import Button from './Button';

export default function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  title = 'Confirm Archive',
  description = 'Are you sure you want to proceed? This action can affect active operations.',
  confirmLabel = 'Confirm',
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm leading-relaxed text-[#777777]">{description}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
