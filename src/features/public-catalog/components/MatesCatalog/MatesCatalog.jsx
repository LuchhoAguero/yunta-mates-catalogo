import { useMemo, useState } from "react";
import { WHATSAPP_DEFAULT_MESSAGE, WHATSAPP_NUMBER } from "../../../../config/env";
import { useProductsController } from "../../../../hooks/useProductsController";
import { normalizeText } from "../../../../utils/normalizeText";
import WhatsAppButton from "../WhatsAppButton/WhatsAppButton";
import CatalogEmptyState from "../catalog-empty-state/CatalogEmptyState";
import CatalogFilters from "../catalog-filters/CatalogFilters";
import CatalogHero from "../catalog-hero/CatalogHero";
import CatalogProductsGrid from "../catalog-products-grid/CatalogProductsGrid";
import CatalogSummary from "../catalog-summary/CatalogSummary";
import ImageGalleryModal from "../../../../components/ui/ImageGalleryModal/ImageGalleryModal";
import styles from "./MatesCatalog.module.scss";

function toTitleCase(value) {
  return String(value || "")
    .split(" ")
    .filter(Boolean)
    .map((chunk) => `${chunk.charAt(0).toUpperCase()}${chunk.slice(1)}`)
    .join(" ");
}

function getProductImageUrls(product) {
  if (!product) {
    return [];
  }

  if (Array.isArray(product.imageUrls) && product.imageUrls.length) {
    return product.imageUrls.filter(Boolean);
  }

  if (product.imageUrl) {
    return [product.imageUrl];
  }

  return [];
}

function MatesCatalog() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);
  const [gallery, setGallery] = useState({
    isOpen: false,
    title: "",
    images: [],
    index: 0,
  });

  const {
    products,
    filteredProducts,
    categories,
    selectedCategory,
    isLoading,
    error,
    setSelectedCategory,
  } = useProductsController();

  const categoryOptions = useMemo(() => {
    const normalizeCategory = (value) => normalizeText(value) || "sin-categoria";

    return categories.map((category) => {
      if (category === "all") {
        return {
          value: "all",
          label: "Todo el catalogo",
          count: products.length,
        };
      }

      const categoryCount = products.filter(
        (product) => normalizeCategory(product.category) === category,
      ).length;

      return {
        value: category,
        label: toTitleCase(category),
        count: categoryCount,
      };
    });
  }, [categories, products]);

  const selectedCategoryLabel = useMemo(() => {
    const selected = categoryOptions.find(
      (category) => category.value === selectedCategory,
    );
    return selected?.label || "Todo el catalogo";
  }, [categoryOptions, selectedCategory]);

  const visibleProducts = useMemo(() => {
    const normalizedSearch = normalizeText(searchTerm);

    return filteredProducts.filter((product) => {
      const searchableText = normalizeText(
        [product.name, product.description, product.category].join(" "),
      );
      const matchSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);
      const matchAvailability = showOnlyAvailable
        ? Number(product.stock || 0) > 0
        : true;

      return matchSearch && matchAvailability;
    });
  }, [filteredProducts, searchTerm, showOnlyAvailable]);

  const hasActiveFilters =
    Boolean(searchTerm) || showOnlyAvailable || selectedCategory !== "all";

  const clearFilters = () => {
    setSearchTerm("");
    setShowOnlyAvailable(false);
    setSelectedCategory("all");
  };

  const handleOpenGallery = (product, startIndex = 0) => {
    const images = getProductImageUrls(product);

    if (!images.length) {
      return;
    }

    setGallery({
      isOpen: true,
      title: product.name || "Producto",
      images,
      index: startIndex,
    });
  };

  const handleCloseGallery = () => {
    setGallery((current) => ({ ...current, isOpen: false }));
  };

  const handleMoveGallery = (direction) => {
    setGallery((current) => {
      const step = direction === "next" ? 1 : -1;
      const nextIndex =
        (current.index + step + current.images.length) % current.images.length;
      return { ...current, index: nextIndex };
    });
  };

  return (
    <main className={styles.page}>
      <CatalogHero
        searchTerm={searchTerm}
        totalProducts={products.length}
        onSearchChange={setSearchTerm}
        onClearSearch={() => setSearchTerm("")}
      />

      <section className={styles.section}>
        <CatalogFilters
          categoryOptions={categoryOptions}
          selectedCategory={selectedCategory}
          showOnlyAvailable={showOnlyAvailable}
          onCategoryChange={setSelectedCategory}
          onAvailabilityChange={setShowOnlyAvailable}
        />
      </section>

      <section className={styles.section}>
        <CatalogSummary
          totalVisible={visibleProducts.length}
          selectedCategory={selectedCategory}
          selectedCategoryLabel={selectedCategoryLabel}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />
      </section>

      <section id="catalogo-listado" className={styles.section}>
        <CatalogProductsGrid
          products={visibleProducts}
          isLoading={isLoading}
          error={error}
          onOpenGallery={handleOpenGallery}
        />
      </section>

      {!isLoading && !error && visibleProducts.length === 0 && (
        <section className={styles.section}>
          <CatalogEmptyState onResetFilters={clearFilters} />
        </section>
      )}

      <ImageGalleryModal
        gallery={gallery}
        onClose={handleCloseGallery}
        onMove={handleMoveGallery}
        onSelectIndex={(index) =>
          setGallery((current) => ({ ...current, index }))
        }
      />

      <WhatsAppButton
        phoneNumber={WHATSAPP_NUMBER}
        defaultMessage={WHATSAPP_DEFAULT_MESSAGE}
        label="Escribinos por WhatsApp"
      />
    </main>
  );
}

export default MatesCatalog;
