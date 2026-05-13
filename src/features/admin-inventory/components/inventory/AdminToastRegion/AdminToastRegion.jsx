import styles from "../AdminInventory.module.scss";

function getToastTypeClass(type) {
  if (type === "success") {
    return styles.toastSuccess;
  }

  if (type === "error") {
    return styles.toastError;
  }

  if (type === "loading") {
    return styles.toastLoading;
  }

  return styles.toastInfo;
}

function AdminToastRegion({ toasts, onRemoveToast }) {
  return (
    <div className={styles.toastRegion} aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`${styles.toast} ${getToastTypeClass(toast.type)}`}
        >
          <p>{toast.message}</p>
          <button
            type="button"
            onClick={() => onRemoveToast(toast.id)}
            aria-label="Cerrar notificacion"
          >
            x
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminToastRegion;
