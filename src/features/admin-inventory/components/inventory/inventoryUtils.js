export const BASE_CATEGORIES = ["mates", "bombillas", "termos"];

export function normalizeCategoryName(value) {
  return String(value || "").trim().toLowerCase();
}

export function formatPrice(value) {
  return `$${Number(value || 0).toLocaleString("es-AR")}`;
}

export function getDiscountPercentage(product) {
  return Math.min(Math.max(Number(product?.discountPercentage || 0), 0), 90);
}

export function getDiscountedPrice(product) {
  const basePrice = Number(product?.price || 0);
  const discount = getDiscountPercentage(product);
  if (!discount) {
    return basePrice;
  }

  return Math.round(basePrice * (1 - discount / 100));
}

export function escapeCsvValue(value) {
  const raw = String(value ?? "");
  const escaped = raw.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function getProductImageUrls(product) {
  if (!product) {
    return [];
  }

  const urls =
    product.imageUrls && product.imageUrls.length
      ? product.imageUrls
      : product.imageUrl
        ? [product.imageUrl]
        : [];

  return [...new Set(urls.filter(Boolean))];
}
