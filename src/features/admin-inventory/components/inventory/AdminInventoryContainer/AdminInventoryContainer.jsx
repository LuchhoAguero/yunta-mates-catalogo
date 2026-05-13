import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import EditModalProduct from "../../EditModalProduct/EditModalProduct";
import ConfirmDialog from "../../../../../components/ui/ConfirmDialog/ConfirmDialog";
import ImageGalleryModal from "../../../../../components/ui/ImageGalleryModal/ImageGalleryModal";
import { useProductsController } from "../../../../../hooks/useProductsController";
import {
  deleteProductImagesByUrls,
  uploadProductImageFiles,
} from "../../../../../services/storage/productImagesService";
import { enqueueStorageCleanupJob } from "../../../../../services/storage/storageCleanupJobsService";
import { supabaseClient } from "../../../../../services/supabase/supabaseClient";
import { useAdminCategories } from "../../../hooks/useAdminCategories";
import { useAdminToasts } from "../../../hooks/useAdminToasts";
import AdminShell from "../../../layouts/AdminShell/AdminShell";
import AdminCategoriesSection from "../AdminCategoriesSection/AdminCategoriesSection";
import AdminInventoryTabs from "../AdminInventoryTabs/AdminInventoryTabs";
import AdminProductsSection from "../AdminProductsSection/AdminProductsSection";
import AdminToastRegion from "../AdminToastRegion/AdminToastRegion";
import styles from "../AdminInventory.module.scss";
import {
  escapeCsvValue,
  getDiscountedPrice,
  getDiscountPercentage,
  getProductImageUrls,
  normalizeCategoryName,
} from "../inventoryUtils";

function AdminInventoryContainer() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("products");
  const [productFilter, setProductFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [productToEdit, setProductToEdit] = useState(null);
  const [modalVersion, setModalVersion] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [productPendingDelete, setProductPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageViewer, setImageViewer] = useState({
    isOpen: false,
    title: "",
    images: [],
    index: 0,
  });

  const {
    products,
    createProduct,
    updateProduct,
    deleteProduct,
    changeProductStock,
    isLoading,
    error,
    actionError,
  } = useProductsController();

  const {
    categories,
    visibleCategories,
    categorySearchTerm,
    newCategoryName,
    isCategoriesLoading,
    categoriesError,
    setCategorySearchTerm,
    setNewCategoryName,
    handleAddCategory,
  } = useAdminCategories(products, setStatusMessage);

  const handleStatusMessageShown = useCallback(() => {
    setStatusMessage("");
  }, []);

  const { toasts, pushToast, removeToast } = useAdminToasts({
    isInventoryLoading: isLoading,
    isCategoriesLoading,
    error,
    actionError,
    categoriesError,
    statusMessage,
    onStatusMessageShown: handleStatusMessageShown,
  });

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
    const withStock = products.filter((product) => Number(product.stock || 0) > 0).length;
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

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setProductToEdit(null);
    setStatusMessage("");
    setModalVersion((current) => current + 1);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setModalMode("edit");
    setProductToEdit(product);
    setStatusMessage("");
    setModalVersion((current) => current + 1);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!isSubmitting) {
      setIsModalOpen(false);
      setProductToEdit(null);
    }
  };

  const handleOpenImageViewer = (product, startIndex = 0) => {
    const imageUrls = getProductImageUrls(product);

    if (!imageUrls.length) {
      pushToast("Este producto no tiene imagenes cargadas.", {
        type: "info",
        autoCloseMs: 2400,
      });
      return;
    }

    setImageViewer({
      isOpen: true,
      title: product.name,
      images: imageUrls,
      index: startIndex,
    });
  };

  const handleCloseImageViewer = () => {
    setImageViewer((current) => ({ ...current, isOpen: false }));
  };

  const handleMoveImageViewer = (direction) => {
    setImageViewer((current) => {
      const nextIndex =
        direction === "next"
          ? (current.index + 1) % current.images.length
          : (current.index - 1 + current.images.length) % current.images.length;

      return {
        ...current,
        index: nextIndex,
      };
    });
  };

  const handleSaveProduct = async (modalPayload) => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("");

    const uploadedImageUrls = [];
    const newImageUrlById = {};

    if (modalPayload.selectedImageFiles.length) {
      try {
        const uploadResults = await uploadProductImageFiles(
          modalPayload.selectedImageFiles,
          {
            productId:
              modalMode === "edit" ? productToEdit?.id || "edit" : "new",
          },
        );

        uploadedImageUrls.push(
          ...uploadResults.map((uploadItem) => uploadItem.publicUrl),
        );

        modalPayload.newImageMeta.forEach((newItem, index) => {
          newImageUrlById[newItem.id] = uploadResults[index]?.publicUrl || "";
        });
      } catch (uploadError) {
        setStatusMessage(
          uploadError.message || "No fue posible subir las imagenes.",
        );
        setIsSubmitting(false);
        return;
      }
    }

    const orderedUrls = modalPayload.orderedImageItems
      .map((item) => {
        if (item.type === "existing") {
          return item.url;
        }

        return newImageUrlById[item.id] || "";
      })
      .filter(Boolean);

    const manualCoverUrl = modalPayload.imageUrl || "";
    const coverFromItems =
      modalPayload.orderedImageItems.find(
        (item) => item.id === modalPayload.coverImageId,
      ) || null;

    const coverUrlFromSelection = coverFromItems
      ? coverFromItems.type === "existing"
        ? coverFromItems.url
        : newImageUrlById[coverFromItems.id] || ""
      : "";

    const coverUrl =
      manualCoverUrl || coverUrlFromSelection || orderedUrls[0] || "";

    const uniqueImageUrls = [
      ...new Set([coverUrl, ...orderedUrls, manualCoverUrl].filter(Boolean)),
    ];

    const payload = {
      name: modalPayload.name,
      category: normalizeCategoryName(modalPayload.category),
      description: modalPayload.description,
      price: modalPayload.price,
      stock: modalPayload.stock,
      discountPercentage: modalPayload.discountPercentage,
      imageUrl: uniqueImageUrls[0] || "",
      imageUrls: uniqueImageUrls,
    };

    let operationResult = null;
    const previousImageUrls =
      modalMode === "edit"
        ? productToEdit?.imageUrls?.length
          ? productToEdit.imageUrls
          : productToEdit?.imageUrl
            ? [productToEdit.imageUrl]
            : []
        : [];

    if (modalMode === "edit" && productToEdit?.id) {
      operationResult = await updateProduct(productToEdit.id, payload);

      if (operationResult) {
        const removedUrls = previousImageUrls.filter(
          (url) => !uniqueImageUrls.includes(url),
        );

        if (removedUrls.length) {
          try {
            await deleteProductImagesByUrls(removedUrls);
          } catch {
            try {
              await enqueueStorageCleanupJob(removedUrls, "replace-on-update");
            } catch {
              // Keep UX resilient even if queue insert fails.
            }

            setStatusMessage(
              "Producto actualizado. Algunas fotos viejas quedaron en cola para limpieza.",
            );
          }
        }

        setStatusMessage("Producto actualizado correctamente.");
      }
    } else {
      operationResult = await createProduct(payload);

      if (operationResult) {
        setStatusMessage("Producto creado correctamente.");
      }
    }

    if (!operationResult && uploadedImageUrls.length) {
      try {
        await deleteProductImagesByUrls(uploadedImageUrls);
      } catch {
        try {
          await enqueueStorageCleanupJob(
            uploadedImageUrls,
            "rollback-on-failed-save",
          );
        } catch {
          // Avoid overriding the main operation error with cleanup queue errors.
        }
      }
    }

    if (operationResult) {
      setIsModalOpen(false);
      setProductToEdit(null);
    }

    setIsSubmitting(false);
  };

  const handleRequestDelete = (productId) => {
    const product = products.find((item) => item.id === productId);

    if (!product) {
      pushToast("No se encontro el producto a eliminar.", {
        type: "error",
        autoCloseMs: 3000,
      });
      return;
    }

    setProductPendingDelete(product);
  };

  const handleConfirmDelete = async () => {
    if (!productPendingDelete || isDeleting) {
      return;
    }

    setIsDeleting(true);
    const productId = productPendingDelete.id;
    const productToDelete = products.find(
      (product) => product.id === productId,
    );
    const imageUrlsToDelete = productToDelete?.imageUrls?.length
      ? productToDelete.imageUrls
      : productToDelete?.imageUrl
        ? [productToDelete.imageUrl]
        : [];

    const wasDeleted = await deleteProduct(productId);

    if (wasDeleted) {
      if (imageUrlsToDelete.length) {
        try {
          await deleteProductImagesByUrls(imageUrlsToDelete);
        } catch {
          try {
            await enqueueStorageCleanupJob(imageUrlsToDelete, "delete-product");
          } catch {
            // Keep deletion successful even if cleanup queue fails.
          }

          setStatusMessage(
            "Producto eliminado. Algunas fotos quedaron en cola para limpieza.",
          );
          return;
        }
      }

      setStatusMessage("Producto eliminado correctamente.");
    }

    setProductPendingDelete(null);
    setIsDeleting(false);
  };

  const handleCancelDelete = () => {
    if (!isDeleting) {
      setProductPendingDelete(null);
    }
  };

  const handleStockChange = async (productId, delta) => {
    const updated = await changeProductStock(productId, delta);

    if (updated) {
      setStatusMessage("Stock actualizado.");
    }
  };

  const handleExportProducts = () => {
    if (!visibleProducts.length) {
      setStatusMessage("No hay productos para exportar con el filtro actual.");
      return;
    }

    const headers = [
      "ID",
      "Nombre",
      "Categoria",
      "Precio Lista",
      "Descuento %",
      "Precio Final",
      "Stock",
      "En Stock",
      "Descripcion",
      "Imagen Portada",
    ];

    const rows = visibleProducts.map((product) => {
      const discount = getDiscountPercentage(product);
      const finalPrice = getDiscountedPrice(product);
      const inStock = Number(product.stock || 0) > 0 ? "SI" : "NO";

      return [
        product.id,
        product.name,
        product.category,
        Number(product.price || 0),
        discount,
        finalPrice,
        Number(product.stock || 0),
        inStock,
        product.description || "",
        product.imageUrl || "",
      ];
    });

    const csvLines = [headers, ...rows]
      .map((row) => row.map((value) => escapeCsvValue(value)).join(";"))
      .join("\n");

    const csvContent = `\uFEFF${csvLines}`;
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const dateLabel = new Date().toISOString().slice(0, 10);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `inventario-yunta-${dateLabel}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);

    setStatusMessage(`Se exportaron ${visibleProducts.length} productos.`);
  };

  const handleLogout = async () => {
    if (supabaseClient) {
      await supabaseClient.auth.signOut();
    }

    navigate("/admin/login");
  };

  return (
    <AdminShell
      metrics={shellMetrics}
        onCreateProduct={handleOpenCreateModal}
        onExportProducts={handleExportProducts}
        onLogout={handleLogout}
    >
      <section className={styles.page}>

      <AdminInventoryTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === "products" && (
        <AdminProductsSection
          categories={categories}
          productFilter={productFilter}
          searchTerm={searchTerm}
          visibleProducts={visibleProducts}
          onSearchTermChange={setSearchTerm}
          onProductFilterChange={setProductFilter}
          onExportProducts={handleExportProducts}
          onOpenImageViewer={handleOpenImageViewer}
          onStockChange={handleStockChange}
          onOpenEditModal={handleOpenEditModal}
          onDeleteProduct={handleRequestDelete}
        />
      )}

      {activeTab === "categories" && (
        <AdminCategoriesSection
          visibleCategories={visibleCategories}
          categorySearchTerm={categorySearchTerm}
          newCategoryName={newCategoryName}
          onCategorySearchTermChange={setCategorySearchTerm}
          onNewCategoryNameChange={setNewCategoryName}
          onAddCategory={handleAddCategory}
        />
      )}

      <ImageGalleryModal
        gallery={imageViewer}
        onClose={handleCloseImageViewer}
        onMove={handleMoveImageViewer}
        counterLabel="Imagen"
        onSelectIndex={(index) =>
          setImageViewer((current) => ({ ...current, index }))
        }
      />

      <AdminToastRegion toasts={toasts} onRemoveToast={removeToast} />

      <ConfirmDialog
        isOpen={Boolean(productPendingDelete)}
        title="Eliminar producto"
        message={
          productPendingDelete
            ? `Vas a eliminar "${productPendingDelete.name}" del catalogo. Esta accion tambien intentara borrar sus imagenes.`
            : ""
        }
        confirmLabel="Eliminar"
        isSubmitting={isDeleting}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />

      <EditModalProduct
        key={`product-modal-${modalVersion}`}
        isOpen={isModalOpen}
        mode={modalMode}
        product={productToEdit}
        categories={categories}
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSave={handleSaveProduct}
      />
      </section>
    </AdminShell>
  );
}

export default AdminInventoryContainer;
