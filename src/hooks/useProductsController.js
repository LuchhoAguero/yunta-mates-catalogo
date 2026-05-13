import { useEffect, useMemo, useState } from "react";
import {
  createCatalogProduct,
  deleteCatalogProduct,
  getCatalogProducts,
  updateCatalogProduct,
  updateCatalogProductStock,
} from "../services/products/productsService";

function normalizeCategory(category) {
  return category?.trim().toLowerCase() || "sin-categoria";
}

function getProductsErrorMessage(error) {
  const rawMessage = String(error?.message || error || "").toLowerCase();

  if (
    rawMessage.includes("fetch failed") ||
    rawMessage.includes("failed to fetch") ||
    rawMessage.includes("networkerror") ||
    rawMessage.includes("host desconocido")
  ) {
    return "No se pudo conectar con Supabase. Revisa VITE_SUPABASE_URL, la conexion a internet o el estado del proyecto.";
  }

  if (
    rawMessage.includes("supabase no esta configurado") ||
    rawMessage.includes("vite_supabase_url")
  ) {
    return error.message;
  }

  return "No fue posible cargar los productos.";
}

export function useProductsController() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getCatalogProducts();

        if (!isMounted) {
          return;
        }

        setProducts(result);
      } catch (loadError) {
        if (!isMounted) {
          return;
        }

        setError(getProductsErrorMessage(loadError));
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const source = products.map((product) =>
      normalizeCategory(product.category),
    );
    return ["all", ...new Set(source)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") {
      return products;
    }

    return products.filter(
      (product) => normalizeCategory(product.category) === selectedCategory,
    );
  }, [products, selectedCategory]);

  const createProduct = async (newProduct) => {
    setActionError("");

    try {
      const createdProduct = await createCatalogProduct(newProduct);
      setProducts((currentProducts) => [createdProduct, ...currentProducts]);
      return createdProduct;
    } catch {
      setActionError("No fue posible crear el producto.");
      return null;
    }
  };

  const updateProduct = async (productId, updates) => {
    setActionError("");

    try {
      const updatedProduct = await updateCatalogProduct(productId, updates);

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === productId ? updatedProduct : product,
        ),
      );

      return updatedProduct;
    } catch {
      setActionError("No fue posible actualizar el producto.");
      return null;
    }
  };

  const deleteProduct = async (productId) => {
    setActionError("");

    try {
      await deleteCatalogProduct(productId);
      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== productId),
      );
      return true;
    } catch {
      setActionError("No fue posible eliminar el producto.");
      return false;
    }
  };

  const changeProductStock = async (productId, delta) => {
    setActionError("");

    try {
      const updatedProduct = await updateCatalogProductStock(productId, delta);

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === productId ? updatedProduct : product,
        ),
      );

      return updatedProduct;
    } catch {
      setActionError("No fue posible actualizar el stock.");
      return null;
    }
  };

  return {
    products,
    filteredProducts,
    categories,
    selectedCategory,
    isLoading,
    error,
    actionError,
    setSelectedCategory,
    createProduct,
    updateProduct,
    deleteProduct,
    changeProductStock,
  };
}
