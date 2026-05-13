import styles from "../AdminInventory.module.scss";

function AdminInventoryTabs({ activeTab, onTabChange }) {
  return (
    <section className={styles.mainTabs}>
      <button
        type="button"
        className={activeTab === "products" ? styles.activeTab : ""}
        onClick={() => onTabChange("products")}
      >
        Productos
      </button>
      <button
        type="button"
        className={activeTab === "categories" ? styles.activeTab : ""}
        onClick={() => onTabChange("categories")}
      >
        Categorias
      </button>
    </section>
  );
}

export default AdminInventoryTabs;
