import Modal from './Modal';
import './ConfirmModal.css';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message,
  confirmText = 'Delete',
  onConfirm,
  onCancel,
}) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel} size="sm">
      <p className="confirm-message">{message}</p>
      <div className="confirm-actions">
        <button
          type="button"
          className="btn btn-outline"
          autoFocus
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            onConfirm();
            onCancel();
          }}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
