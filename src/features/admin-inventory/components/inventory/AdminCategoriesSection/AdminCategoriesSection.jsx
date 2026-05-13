import Button from "../../../../../components/ui/Button/Button";
import TableToolbar from "../../../../../components/ui/TableToolbar/TableToolbar";
import styles from "../AdminInventory.module.scss";

function AdminCategoriesSection({
  visibleCategories,
  categorySearchTerm,
  newCategoryName,
  onCategorySearchTermChange,
  onNewCategoryNameChange,
  onAddCategory,
}) {
  return (
    <div className={styles.categoriesWorkspace}>
      <TableToolbar
        searchValue={categorySearchTerm}
        searchLabel="Buscar categoria"
        searchPlaceholder="Nombre de categoria"
        onSearchChange={onCategorySearchTermChange}
      />

      <section className={styles.categoriesPanel}>
        <div className={styles.categoryPanelHeader}>
          <div>
            <h2>Gestion de categorias</h2>
            <p>
              Crea nuevas categorias para productos como canastas, bolsos o yerbas.
            </p>
          </div>
          <strong>{visibleCategories.length}</strong>
        </div>

        <form className={styles.categoryForm} onSubmit={onAddCategory}>
          <div className={styles.muiField}>
            <label className={styles.muiLabel} htmlFor="new-category-name">
              Nombre de categoria <span>*</span>
            </label>
            <input
              id="new-category-name"
              className={styles.muiControl}
              placeholder="Ej: materas"
              value={newCategoryName}
              onChange={(event) => onNewCategoryNameChange(event.target.value)}
            />
            <p className={styles.muiHint}>
              Se guarda en Supabase y aparece en filtros.
            </p>
          </div>
          <Button type="submit" variant="secondary">
            Agregar categoria
          </Button>
        </form>
      </section>

      {visibleCategories.length ? (
        <section className={styles.categoryGrid}>
          {visibleCategories.map((category) => (
            <article key={category.name} className={styles.categoryCard}>
              <div>
                <h3>{category.name}</h3>
                <p>
                  {category.productCount}{" "}
                  {category.productCount === 1 ? "producto" : "productos"}
                </p>
              </div>
              <span>{category.isBase ? "Base" : "Personalizada"}</span>
            </article>
          ))}
        </section>
      ) : (
        <section className={styles.emptyProducts}>
          <h2>No hay categorias para este filtro</h2>
          <p>Proba limpiando la busqueda o creando una categoria nueva.</p>
        </section>
      )}
    </div>
  );
}

export default AdminCategoriesSection;
