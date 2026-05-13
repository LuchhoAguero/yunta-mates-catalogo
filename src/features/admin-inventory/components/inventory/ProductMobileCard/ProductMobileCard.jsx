import {
  formatPrice,
  getDiscountedPrice,
  getDiscountPercentage,
  getProductImageUrls,
} from "../inventoryUtils";
import styles from "./ProductMobileCard.module.scss";

function ProductMobileCard({
  product,
  onOpenImageViewer,
  onStockChange,
  onOpenEditModal,
  onDeleteProduct,
}) {
  const imageUrls = getProductImageUrls(product);
  const discount = getDiscountPercentage(product);
  const finalPrice = getDiscountedPrice(product);
  const hasStock = Number(product.stock || 0) > 0;

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        {imageUrls[0] ? (
          <button
            type="button"
            className={styles.imageButton}
            onClick={() => onOpenImageViewer(product, 0)}
          >
            <img src={imageUrls[0]} alt={product.name} />
          </button>
        ) : (
          <div className={styles.placeholder}>YM</div>
        )}

        <div className={styles.titleBlock}>
          <span>{product.category}</span>
          <h3>{product.name}</h3>
          <p>{product.description || "Sin descripcion"}</p>
        </div>
      </header>

      <div className={styles.details}>
        <div>
          <span>Precio</span>
          {discount > 0 && <del>{formatPrice(product.price)}</del>}
          <strong>{formatPrice(finalPrice)}</strong>
        </div>
        <div>
          <span>Estado</span>
          <strong className={hasStock ? styles.available : styles.noStock}>
            {hasStock ? "Disponible" : "Sin stock"}
          </strong>
        </div>
      </div>

      <div className={styles.stockRow}>
        <span>Stock</span>
        <div>
          <button type="button" onClick={() => onStockChange(product.id, -1)}>
            -
          </button>
          <strong>{product.stock}</strong>
          <button type="button" onClick={() => onStockChange(product.id, 1)}>
            +
          </button>
        </div>
      </div>

      {!!imageUrls.length && (
        <button
          type="button"
          className={styles.photosButton}
          onClick={() => onOpenImageViewer(product, 0)}
        >
          Ver fotos ({imageUrls.length})
        </button>
      )}

      <footer className={styles.actions}>
        <button type="button" onClick={() => onOpenEditModal(product)}>
          Editar
        </button>
        <button
          type="button"
          className={styles.deleteButton}
          onClick={() => onDeleteProduct(product.id)}
        >
          Eliminar
        </button>
      </footer>
    </article>
  );
}

export default ProductMobileCard;
