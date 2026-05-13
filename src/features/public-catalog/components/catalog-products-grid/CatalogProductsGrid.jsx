import ProductCard from "../ProductCard/ProductCard";
import SkeletonCard from "../SkeletonCard/SkeletonCard";
import styles from "./CatalogProductsGrid.module.scss";

const SKELETON_COUNT = 8;

function CatalogProductsGrid({ products, isLoading, error, onOpenGallery }) {
  if (isLoading) {
    return (
      <div className={styles.grid} aria-live="polite">
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <SkeletonCard key={`catalog-skeleton-${index}`} />
        ))}
      </div>
    );
  }

  return (
    <>
      {error && (
        <div className={styles.errorBanner}>
          <p>{error}</p>
        </div>
      )}

      <div className={styles.grid}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onOpenGallery={onOpenGallery}
          />
        ))}
      </div>
    </>
  );
}

export default CatalogProductsGrid;
