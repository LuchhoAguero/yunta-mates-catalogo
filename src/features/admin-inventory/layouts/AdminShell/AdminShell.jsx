import { Link } from "react-router-dom";
import logoImage from "../../../../assets/logo.png";
import Button from "../../../../components/ui/Button/Button";
import styles from "./AdminShell.module.scss";

const navigationItems = [
  { label: "Inventario", href: "/admin/inventario", active: true },
  { label: "Catalogo publico", href: "/catalogo/mates" },
];

function AdminShell({
  children,
  title = "Panel de Inventario",
  description = "Gestiona stock, precios, descuentos y fotos del catalogo.",
  metrics = [],
  onCreateProduct,
  onExportProducts,
  onLogout,
}) {
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link to="/catalogo/mates" className={styles.brand}>
          <img src={logoImage} alt="Yunta Mates" />
          <div>
            <strong>Yunta Mates</strong>
            <span>Admin comercial</span>
          </div>
        </Link>

        <nav className={styles.nav} aria-label="Navegacion admin">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={item.active ? styles.navItemActive : styles.navItem}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <p className={styles.eyebrow}>Administracion</p>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>

          <div className={styles.actions}>
            <Button onClick={onCreateProduct}>Nuevo producto</Button>
            <Button variant="secondary" onClick={onExportProducts}>
              Exportar CSV
            </Button>
            <Button variant="ghost" onClick={onLogout}>
              Cerrar sesion
            </Button>
          </div>
        </header>

        {!!metrics.length && (
          <section className={styles.metrics} aria-label="Resumen de inventario">
            {metrics.map((metric) => (
              <article key={metric.label}>
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
              </article>
            ))}
          </section>
        )}

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}

export default AdminShell;
