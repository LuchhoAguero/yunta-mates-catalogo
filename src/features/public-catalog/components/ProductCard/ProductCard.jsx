import styles from "./ProductCard.module.scss";

function formatPrice(value) {
  return `$${Number(value || 0).toLocaleString("es-AR")}`;
}

function ProductCard({
  product,
  isAdmin = false,
  onIncreaseStock,
  onDecreaseStock,
  onDelete,
  onOpenGallery,
}) {
  const isAvailable = (product.stock || 0) > 0;
  const imageUrls =
    product.imageUrls && product.imageUrls.length
      ? product.imageUrls
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const categoryLabel = product.category || "sin categoria";
  const primaryImage = imageUrls[0] || "";
  const basePrice = Number(product.price || 0);
  const discountPercentage = Math.min(
    Math.max(Number(product.discountPercentage || 0), 0),
    90,
  );
  const hasDiscount = discountPercentage > 0;
  const finalPrice = hasDiscount
    ? Math.round(basePrice * (1 - discountPercentage / 100))
    : basePrice;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {primaryImage ? (
          <button
            type="button"
            className={styles.imageButton}
            onClick={() => onOpenGallery?.(product, 0)}
          >
            <img src={primaryImage} alt={product.name} />
            {imageUrls.length > 1 && (
              <span className={styles.galleryBadge}>
                +{imageUrls.length - 1} fotos
              </span>
            )}
          </button>
        ) : (
          <div className={styles.placeholder}>Yunta Mates</div>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.metaRow}>
          <p className={styles.categoryPill}>{categoryLabel}</p>
          {hasDiscount && (
            <p className={styles.discountBadge}>-{discountPercentage}%</p>
          )}
        </div>

        <h3>{product.name}</h3>
        <p className={styles.description}>
          {product.description || "Sin descripcion"}
        </p>

        <div className={styles.priceBlock}>
          {hasDiscount && (
            <p className={styles.priceOriginal}>{formatPrice(basePrice)}</p>
          )}
          <p className={styles.price}>{formatPrice(finalPrice)}</p>
        </div>

        <p className={isAvailable ? styles.available : styles.unavailable}>
          {isAvailable ? `Disponible: ${product.stock}` : "Sin stock"}
        </p>

        {isAdmin && (
          <div className={styles.actions}>
            <button type="button" onClick={() => onDecreaseStock?.(product.id)}>
              -1 stock
            </button>
            <button type="button" onClick={() => onIncreaseStock?.(product.id)}>
              +1 stock
            </button>
            <button type="button" onClick={() => onDelete?.(product.id)}>
              Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default ProductCard;
