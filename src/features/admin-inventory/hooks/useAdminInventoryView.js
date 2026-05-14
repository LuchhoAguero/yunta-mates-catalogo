import { useMemo, useState } from "react";
import {
  getDiscountPercentage,
  normalizeCategoryName,
} from "../components/inventory/inventoryUtils";

export function useAdminInventoryView(products) {
  const [activeTab, setActiveTab] = useState("products");
  const [productFilter, setProductFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const visibleProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      const matchCategory =
        productFilter === "all" ||
        normalizeCategoryName(product.category) === productFilter;

      const searchableText = [
        product.name,
        product.category,
        product.description,
      ]
        .join(" ")
        .toLowerCase();

      const matchSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchCategory && matchSearch;
    });
  }, [products, productFilter, searchTerm]);

  const inventoryMetrics = useMemo(() => {
    const totalProducts = products.length;
    const withStock = products.filter(
      (product) => Number(product.stock || 0) > 0,
    ).length;
    const withDiscount = products.filter(
      (product) => getDiscountPercentage(product) > 0,
    ).length;
    const totalStockUnits = products.reduce(
      (accumulator, product) => accumulator + Number(product.stock || 0),
      0,
    );

    return {
      totalProducts,
      withStock,
      withDiscount,
      totalStockUnits,
    };
  }, [products]);

  const shellMetrics = useMemo(
    () => [
      { label: "Productos totales", value: inventoryMetrics.totalProducts },
      { label: "Con stock", value: inventoryMetrics.withStock },
      { label: "Con descuento", value: inventoryMetrics.withDiscount },
      { label: "Unidades", value: inventoryMetrics.totalStockUnits },
    ],
    [inventoryMetrics],
  );

  return {
    activeTab,
    productFilter,
    searchTerm,
    visibleProducts,
    inventoryMetrics,
    shellMetrics,
    setActiveTab,
    setProductFilter,
    setSearchTerm,
  };
}
