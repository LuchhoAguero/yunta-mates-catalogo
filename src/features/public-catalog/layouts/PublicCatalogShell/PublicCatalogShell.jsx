import { Link } from "react-router-dom";
import logoImage from "../../../../assets/logo.png";
import styles from "./PublicCatalogShell.module.scss";

function PublicCatalogShell({ children }) {
  const year = new Date().getFullYear();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/catalogo/mates" className={styles.brand}>
            <img src={logoImage} alt="Yunta Mates" />
            <div>
              <strong>Yunta Mates</strong>
              <span>Catalogo productos</span>
            </div>
          </Link>

          <nav className={styles.nav}>
            <a href="#catalogo-listado">Ver catalogo</a>
            <Link to="/admin/login">Ingreso admin</Link>
          </nav>
        </div>
      </header>

      <div className={styles.content}>{children}</div>

      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>Yunta Mates · {year}</p>
          <p></p>
        </div>
      </footer>
    </div>
  );
}

export default PublicCatalogShell;
