import Button from "../Button/Button";
import Modal from "../Modal/Modal";

function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  isSubmitting = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal
      isOpen={isOpen}
      title={title}
      size="sm"
      closeLabel={cancelLabel}
      onClose={onCancel}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? "Procesando..." : confirmLabel}
          </Button>
        </>
      }
    >
      <p style={{ margin: 0, color: "#4c5e6c" }}>{message}</p>
    </Modal>
  );
}

export default ConfirmDialog;
