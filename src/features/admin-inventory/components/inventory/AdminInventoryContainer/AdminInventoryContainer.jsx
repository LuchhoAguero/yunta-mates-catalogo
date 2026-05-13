import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import EditModalProduct from "../../EditModalProduct/EditModalProduct";
import ConfirmDialog from "../../../../../components/ui/ConfirmDialog/ConfirmDialog";
import ImageGalleryModal from "../../../../../components/ui/ImageGalleryModal/ImageGalleryModal";
import { useProductsController } from "../../../../../hooks/useProductsController";
import { supabaseClient } from "../../../../../services/supabase/supabaseClient";
import { useAdminCategories } from "../../../hooks/useAdminCategories";
import { useAdminProductActions } from "../../../hooks/useAdminProductActions";
import { useAdminToasts } from "../../../hooks/useAdminToasts";
import AdminShell from "../../../layouts/AdminShell/AdminShell";
import AdminCategoriesSection from "../AdminCategoriesSection/AdminCategoriesSection";
import AdminInventoryTabs from "../AdminInventoryTabs/AdminInventoryTabs";
import AdminProductsSection from "../AdminProductsSection/AdminProductsSection";
import AdminToastRegion from "../AdminToastRegion/AdminToastRegion";
import styles from "../AdminInventory.module.scss";
import {
  getDiscountPercentage,
  getProductImageUrls,
  normalizeCategoryName,
} from "../inventoryUtils";

function AdminInventoryContainer() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("products");
  const [productFilter, setProductFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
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

  const {
    isModalOpen,
    modalMode,
    productToEdit,
    modalVersion,
    isSubmitting,
    productPendingDelete,
    isDeleting,
    handleOpenCreateModal,
    handleOpenEditModal,
    handleCloseModal,
    handleSaveProduct,
    handleRequestDelete,
    handleConfirmDelete,
    handleCancelDelete,
    handleStockChange,
    handleExportProducts,
  } = useAdminProductActions({
    products,
    visibleProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    changeProductStock,
    setStatusMessage,
    pushToast,
  });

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
