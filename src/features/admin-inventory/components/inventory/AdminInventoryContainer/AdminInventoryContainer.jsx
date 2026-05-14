import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import EditModalProduct from "../../EditModalProduct/EditModalProduct";
import ConfirmDialog from "../../../../../components/ui/ConfirmDialog/ConfirmDialog";
import ImageGalleryModal from "../../../../../components/ui/ImageGalleryModal/ImageGalleryModal";
import { useProductsController } from "../../../../../hooks/useProductsController";
import { supabaseClient } from "../../../../../services/supabase/supabaseClient";
import { useAdminCategories } from "../../../hooks/useAdminCategories";
import { useAdminInventoryView } from "../../../hooks/useAdminInventoryView";
import { useAdminProductActions } from "../../../hooks/useAdminProductActions";
import { useAdminToasts } from "../../../hooks/useAdminToasts";
import AdminShell from "../../../layouts/AdminShell/AdminShell";
import AdminCategoriesSection from "../AdminCategoriesSection/AdminCategoriesSection";
import AdminInventoryTabs from "../AdminInventoryTabs/AdminInventoryTabs";
import AdminProductsSection from "../AdminProductsSection/AdminProductsSection";
import AdminToastRegion from "../AdminToastRegion/AdminToastRegion";
import styles from "../AdminInventory.module.scss";
import { getProductImageUrls } from "../inventoryUtils";

function AdminInventoryContainer() {
  const navigate = useNavigate();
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
    activeTab,
    productFilter,
    searchTerm,
    visibleProducts,
    shellMetrics,
    setActiveTab,
    setProductFilter,
    setSearchTerm,
  } = useAdminInventoryView(products);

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
