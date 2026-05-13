import { useEffect, useMemo, useState } from "react";
import {
  createProductCategory,
  getProductCategories,
} from "../../../services/categories/categoriesService";
import { BASE_CATEGORIES, normalizeCategoryName } from "../components/inventory/inventoryUtils";

export function useAdminCategories(products, onStatusMessage) {
  const [customCategories, setCustomCategories] = useState([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categorySearchTerm, setCategorySearchTerm] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      setIsCategoriesLoading(true);
      setCategoriesError("");

      try {
        const result = await getProductCategories();

        if (!isMounted) {
          return;
        }

        setCustomCategories(result);
      } catch (loadError) {
        if (!isMounted) {
          return;
        }

        setCategoriesError(
          loadError.message || "No fue posible cargar categorias.",
        );
      } finally {
        if (isMounted) {
          setIsCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const fromProducts = products.map((product) =>
      normalizeCategoryName(product.category || "sin-categoria"),
    );

    return [
      ...new Set([...BASE_CATEGORIES, ...customCategories, ...fromProducts]),
    ];
  }, [products, customCategories]);

  const categoryItems = useMemo(
    () =>
      categories.map((category) => ({
        name: category,
        productCount: products.filter(
          (product) => normalizeCategoryName(product.category) === category,
        ).length,
        isBase: BASE_CATEGORIES.includes(category),
      })),
    [categories, products],
  );

  const visibleCategories = useMemo(() => {
    const normalizedSearch = normalizeCategoryName(categorySearchTerm);

    if (!normalizedSearch) {
      return categoryItems;
    }

    return categoryItems.filter((category) =>
      category.name.includes(normalizedSearch),
    );
  }, [categoryItems, categorySearchTerm]);

  const handleAddCategory = (event) => {
    event.preventDefault();

    const normalized = normalizeCategoryName(newCategoryName || "");

    if (!normalized || categories.includes(normalized)) {
      return;
    }

    const createCategory = async () => {
      try {
        const createdCategory = await createProductCategory(normalized);
        setCustomCategories((current) => [
          ...new Set([...current, createdCategory]),
        ]);
        setNewCategoryName("");
        onStatusMessage?.(`Categoria '${createdCategory}' creada.`);
      } catch (createError) {
        onStatusMessage?.(
          createError.message || "No fue posible crear la categoria.",
        );
      }
    };

    createCategory();
  };

  return {
    categories,
    visibleCategories,
    categorySearchTerm,
    newCategoryName,
    isCategoriesLoading,
    categoriesError,
    setCategorySearchTerm,
    setNewCategoryName,
    handleAddCategory,
  };
}
