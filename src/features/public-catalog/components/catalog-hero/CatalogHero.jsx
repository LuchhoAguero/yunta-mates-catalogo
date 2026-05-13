import logoImage from "../../../../assets/logo.png";
import styles from "./CatalogHero.module.scss";

function CatalogHero({ searchTerm, totalProducts, onSearchChange, onClearSearch }) {
  return (
    <header className={styles.hero}>
      <div className={styles.heroGlow} aria-hidden="true" />

      <div className={styles.content}>
        <img className={styles.logo} src={logoImage} alt="Logo Yunta Mates" />

        <h1 className={styles.title}>Catalogo Yunta Mates</h1>
        <p className={styles.subtitle}>
          Productos seleccionados para una ronda de mate con identidad propia.
        </p>

        <p className={styles.kicker}>
          {totalProducts} {totalProducts === 1 ? "producto cargado" : "productos cargados"}
        </p>

        <div className={styles.searchWrap}>
          <svg
            className={styles.searchIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            id="hero-search"
            type="search"
            placeholder="Buscar por nombre, categoria o descripcion"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            className={styles.searchInput}
          />
          {searchTerm && (
            <button
              type="button"
              className={styles.searchClear}
              onClick={onClearSearch}
              aria-label="Limpiar busqueda"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default CatalogHero;
