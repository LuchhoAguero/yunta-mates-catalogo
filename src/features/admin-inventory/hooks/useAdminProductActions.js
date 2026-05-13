import { useState } from "react";
import {
  deleteProductImagesByUrls,
  uploadProductImageFiles,
} from "../../../services/storage/productImagesService";
import { enqueueStorageCleanupJob } from "../../../services/storage/storageCleanupJobsService";
import {
  escapeCsvValue,
  getDiscountedPrice,
  getDiscountPercentage,
  normalizeCategoryName,
} from "../components/inventory/inventoryUtils";

function getProductImageUrls(product) {
  if (product?.imageUrls?.length) {
    return product.imageUrls;
  }

  return product?.imageUrl ? [product.imageUrl] : [];
}

function buildImagePayload(modalPayload, uploadResults) {
  const newImageUrlById = {};

  modalPayload.newImageMeta.forEach((newItem, index) => {
    newImageUrlById[newItem.id] = uploadResults[index]?.publicUrl || "";
  });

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

  return [
    ...new Set([coverUrl, ...orderedUrls, manualCoverUrl].filter(Boolean)),
  ];
}

export function useAdminProductActions({
  products,
  visibleProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  changeProductStock,
  setStatusMessage,
  pushToast,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [productToEdit, setProductToEdit] = useState(null);
  const [modalVersion, setModalVersion] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productPendingDelete, setProductPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleSaveProduct = async (modalPayload) => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("");

    const uploadedImageUrls = [];

    try {
      let uploadResults = [];

      if (modalPayload.selectedImageFiles.length) {
        uploadResults = await uploadProductImageFiles(
          modalPayload.selectedImageFiles,
          {
            productId:
              modalMode === "edit" ? productToEdit?.id || "edit" : "new",
          },
        );

        uploadedImageUrls.push(
          ...uploadResults.map((uploadItem) => uploadItem.publicUrl),
        );
      }

      const uniqueImageUrls = buildImagePayload(modalPayload, uploadResults);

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

      const previousImageUrls =
        modalMode === "edit" ? getProductImageUrls(productToEdit) : [];

      const operationResult =
        modalMode === "edit" && productToEdit?.id
          ? await updateProduct(productToEdit.id, payload)
          : await createProduct(payload);

      if (!operationResult) {
        if (uploadedImageUrls.length) {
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

        return;
      }

      if (modalMode === "edit") {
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
      }

      setStatusMessage(
        modalMode === "edit"
          ? "Producto actualizado correctamente."
          : "Producto creado correctamente.",
      );
      setIsModalOpen(false);
      setProductToEdit(null);
    } catch (saveError) {
      setStatusMessage(saveError.message || "No fue posible guardar el producto.");
    } finally {
      setIsSubmitting(false);
    }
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

    try {
      const imageUrlsToDelete = getProductImageUrls(productPendingDelete);
      const wasDeleted = await deleteProduct(productPendingDelete.id);

      if (!wasDeleted) {
        return;
      }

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
          setProductPendingDelete(null);
          return;
        }
      }

      setStatusMessage("Producto eliminado correctamente.");
      setProductPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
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

  return {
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
  };
}
