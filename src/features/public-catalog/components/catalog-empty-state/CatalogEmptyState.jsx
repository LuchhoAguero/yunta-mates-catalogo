import styles from "./CatalogEmptyState.module.scss";

function CatalogEmptyState({ onResetFilters }) {
  return (
    <section className={styles.emptyState}>
      <svg className={styles.emptyIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <h2>No se encontraron productos</h2>
      <p>Proba cambiando la categoria o limpiando los filtros activos.</p>
      <button type="button" className={styles.button} onClick={onResetFilters}>
        Ver todos los productos
      </button>
    </section>
  );
}

export default CatalogEmptyState;
