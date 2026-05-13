import styles from "./CatalogFilters.module.scss";

function CatalogFilters({
  categoryOptions,
  selectedCategory,
  showOnlyAvailable,
  onCategoryChange,
  onAvailabilityChange,
}) {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h2>Categorias</h2>
        <p>Filtra por tipo de producto o disponibilidad</p>
      </header>

      <div className={styles.categoryPills}>
        {categoryOptions.map((category) => (
          <button
            key={category.value}
            type="button"
            className={`${styles.categoryPill} ${
              selectedCategory === category.value ? styles.categoryPillActive : ""
            }`}
            onClick={() => onCategoryChange(category.value)}
          >
            <span className={styles.pillLabel}>{category.label}</span>
            <span className={styles.pillCount}>{category.count}</span>
          </button>
        ))}
      </div>

      <label className={styles.stockToggle}>
        <input
          type="checkbox"
          checked={showOnlyAvailable}
          onChange={(event) => onAvailabilityChange(event.target.checked)}
          className={styles.stockToggleInput}
        />
        <span className={styles.stockToggleSlider}></span>
        <span className={styles.stockToggleLabel}>Solo productos en stock</span>
      </label>
    </div>
  );
}

export default CatalogFilters;
