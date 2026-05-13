import styles from "./LoadingOverlay.module.scss";

function LoadingOverlay({ label = "Cargando...", fullscreen = false }) {
  return (
    <div className={fullscreen ? styles.fullscreen : styles.inline} aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export default LoadingOverlay;
