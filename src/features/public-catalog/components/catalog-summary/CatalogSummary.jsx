import styles from "./CatalogSummary.module.scss";

function CatalogSummary({
  totalVisible,
  selectedCategory,
  selectedCategoryLabel,
  hasActiveFilters,
  onClearFilters,
}) {
  return (
    <div className={styles.summary}>
      <p className={styles.summaryText}>
        {totalVisible === 0 ? (
          "No se encontraron productos"
        ) : (
          <>
            <strong>{totalVisible}</strong>{" "}
            {totalVisible === 1 ? "producto" : "productos"}
            {selectedCategory !== "all" && (
              <span className={styles.categoryInfo}> en {selectedCategoryLabel}</span>
            )}
          </>
        )}
      </p>

      {hasActiveFilters && (
        <button
          type="button"
          className={styles.clearFilters}
          onClick={onClearFilters}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
          Limpiar filtros
        </button>
      )}
    </div>
  );
}

export default CatalogSummary;
