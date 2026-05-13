import TableToolbar from "../../../../../components/ui/TableToolbar/TableToolbar";
import ProductMobileCard from "../ProductMobileCard/ProductMobileCard";
import styles from "../AdminInventory.module.scss";
import {
  formatPrice,
  getDiscountedPrice,
  getDiscountPercentage,
  getProductImageUrls,
} from "../inventoryUtils";

function AdminProductsSection({
  categories,
  productFilter,
  searchTerm,
  visibleProducts,
  onSearchTermChange,
  onProductFilterChange,
  onExportProducts,
  onOpenImageViewer,
  onStockChange,
  onOpenEditModal,
  onDeleteProduct,
}) {
  return (
    <>
      <TableToolbar
        searchValue={searchTerm}
        searchLabel="Buscar producto"
        searchPlaceholder="Nombre, categoria o descripcion"
        onSearchChange={onSearchTermChange}
        actions={[
          {
            label: "Exportar vista actual",
            onClick: onExportProducts,
            disabled: visibleProducts.length === 0,
          },
        ]}
      />

      <section className={styles.filterTabs}>
        <button
          type="button"
          className={productFilter === "all" ? styles.activeFilter : ""}
          onClick={() => onProductFilterChange("all")}
        >
          Todos
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={productFilter === category ? styles.activeFilter : ""}
            onClick={() => onProductFilterChange(category)}
          >
            {category}
          </button>
        ))}
      </section>

      <section className={styles.tableWrap}>
        <table className={styles.inventoryTable}>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoria</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibleProducts.map((product) => {
              const imageUrls = getProductImageUrls(product);
              const discount = getDiscountPercentage(product);
              const finalPrice = getDiscountedPrice(product);
              const hasStock = Number(product.stock || 0) > 0;

              return (
                <tr key={product.id}>
                  <td>
                    <div className={styles.productCell}>
                      {imageUrls[0] ? (
                        <button
                          type="button"
                          className={styles.imagePreviewButton}
                          onClick={() => onOpenImageViewer(product, 0)}
                          title="Ver imagen en grande"
                        >
                          <img src={imageUrls[0]} alt={product.name} />
                        </button>
                      ) : (
                        <div className={styles.productPlaceholder}>YM</div>
                      )}

                      <div>
                        <strong>{product.name}</strong>
                        <p>{product.description || "Sin descripcion"}</p>
                        {!!imageUrls.length && (
                          <button
                            type="button"
                            className={styles.viewPhotosBtn}
                            onClick={() => onOpenImageViewer(product, 0)}
                          >
                            Ver fotos ({imageUrls.length})
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={styles.categoryPill}>{product.category}</span>
                  </td>
                  <td>
                    <div className={styles.priceCell}>
                      {discount > 0 && (
                        <p className={styles.basePrice}>
                          {formatPrice(product.price)}
                        </p>
                      )}
                      <p className={styles.finalPrice}>{formatPrice(finalPrice)}</p>
                      {discount > 0 && (
                        <span className={styles.discountPill}>-{discount}%</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className={styles.stockCell}>
                      <button
                        type="button"
                        onClick={() => onStockChange(product.id, -1)}
                      >
                        -
                      </button>
                      <strong>{product.stock}</strong>
                      <button type="button" onClick={() => onStockChange(product.id, 1)}>
                        +
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      className={hasStock ? styles.statusAvailable : styles.statusNoStock}
                    >
                      {hasStock ? "Disponible" : "Sin stock"}
                    </span>
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.editBtn}
                        onClick={() => onOpenEditModal(product)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => onDeleteProduct(product.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className={styles.mobileList} aria-label="Productos">
        {visibleProducts.map((product) => (
          <ProductMobileCard
            key={product.id}
            product={product}
            onOpenImageViewer={onOpenImageViewer}
            onStockChange={onStockChange}
            onOpenEditModal={onOpenEditModal}
            onDeleteProduct={onDeleteProduct}
          />
        ))}
      </section>

      {!visibleProducts.length && (
        <section className={styles.emptyProducts}>
          <h2>No hay productos para este filtro</h2>
          <p>Proba cambiando categoria o limpiando el buscador.</p>
        </section>
      )}
    </>
  );
}

export default AdminProductsSection;
