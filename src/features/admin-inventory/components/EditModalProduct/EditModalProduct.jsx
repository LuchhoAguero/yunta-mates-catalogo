import { useEffect, useRef, useState } from "react";
import Button from "../../../../components/ui/Button/Button";
import Modal from "../../../../components/ui/Modal/Modal";
import { validateProductImageFiles } from "../../../../services/storage/productImagesService";
import styles from "./EditModalProduct.module.scss";

function buildInitialState(product, defaultCategory) {
  return {
    name: product?.name || "",
    category: product?.category || defaultCategory,
    description: product?.description || "",
    price: String(product?.price ?? ""),
    stock: String(product?.stock ?? 0),
    discountPercentage: String(product?.discountPercentage ?? 0),
    imageUrl: product?.imageUrl || "",
  };
}

function getInitialExistingImages(product) {
  if (!product) {
    return [];
  }

  const base = product.imageUrls?.length
    ? product.imageUrls
    : [product.imageUrl];
  return [...new Set((base || []).filter(Boolean))];
}

function makeExistingItems(imageUrls) {
  return imageUrls.map((url, index) => ({
    id: `existing-${index}-${url}`,
    type: "existing",
    url,
  }));
}

function EditModalProduct({
  isOpen,
  mode,
  product,
  categories,
  isSubmitting,
  onClose,
  onSave,
}) {
  const fallbackCategory = categories[0] || "mates";
  const [formData, setFormData] = useState(() =>
    buildInitialState(product, fallbackCategory),
  );
  const [imageItems, setImageItems] = useState(() =>
    makeExistingItems(getInitialExistingImages(product)),
  );
  const [coverImageId, setCoverImageId] = useState(
    () => makeExistingItems(getInitialExistingImages(product))[0]?.id || "",
  );
  const [imageError, setImageError] = useState("");
  const [draggedItemId, setDraggedItemId] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      imageItems.forEach((item) => {
        if (item.type === "new") {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, [imageItems]);

  if (!isOpen) {
    return null;
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setImageError("");
      return;
    }

    const validationError = validateProductImageFiles(files);

    if (validationError) {
      setImageError(validationError);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setImageError("");

    const newItems = files.map((file, index) => ({
      id: `new-${Date.now()}-${index}-${crypto.randomUUID()}`,
      type: "new",
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setImageItems((current) => [...current, ...newItems]);

    setCoverImageId((currentCover) => {
      if (currentCover) {
        return currentCover;
      }

      return newItems[0]?.id || "";
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = (itemToRemove) => {
    if (itemToRemove.type === "new") {
      URL.revokeObjectURL(itemToRemove.previewUrl);
    }

    setImageItems((current) => {
      const nextItems = current.filter((item) => item.id !== itemToRemove.id);

      if (coverImageId === itemToRemove.id) {
        setCoverImageId(nextItems[0]?.id || "");
      }

      return nextItems;
    });
  };

  const handleDragStart = (itemId) => {
    setDraggedItemId(itemId);
  };

  const handleDrop = (targetId) => {
    if (!draggedItemId || draggedItemId === targetId) {
      setDraggedItemId("");
      return;
    }

    setImageItems((current) => {
      const draggedIndex = current.findIndex(
        (item) => item.id === draggedItemId,
      );
      const targetIndex = current.findIndex((item) => item.id === targetId);

      if (draggedIndex === -1 || targetIndex === -1) {
        return current;
      }

      const next = [...current];
      const [draggedItem] = next.splice(draggedIndex, 1);
      next.splice(targetIndex, 0, draggedItem);
      return next;
    });

    setDraggedItemId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const existingImageUrls = imageItems
      .filter((item) => item.type === "existing")
      .map((item) => item.url);
    const selectedImageItems = imageItems.filter((item) => item.type === "new");
    const selectedImageFiles = selectedImageItems.map((item) => item.file);
    const newImageMeta = selectedImageItems.map((item) => ({
      id: item.id,
      name: item.file.name,
    }));

    const payload = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      description: formData.description.trim(),
      price: Number(formData.price || 0),
      stock: Number(formData.stock || 0),
      discountPercentage: Math.min(
        Math.max(Number(formData.discountPercentage || 0), 0),
        90,
      ),
      imageUrl: formData.imageUrl.trim(),
      existingImageUrls,
      selectedImageFiles,
      orderedImageItems: imageItems.map((item) => ({
        id: item.id,
        type: item.type,
        url: item.type === "existing" ? item.url : "",
      })),
      newImageMeta,
      coverImageId,
    };

    await onSave(payload);
  };

  return (
    <Modal
      isOpen={isOpen}
      title={mode === "edit" ? "Editar producto" : "Nuevo producto"}
      size="lg"
      closeLabel="Cerrar"
      onClose={onClose}
    >
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={`${styles.row} ${styles.rowTwo}`}>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="product-name">
                Nombre del producto <span>*</span>
              </label>
              <input
                id="product-name"
                className={styles.fieldControl}
                name="name"
                placeholder="Ej: Mate Imperial Premium"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="product-category">
                Categoria <span>*</span>
              </label>
              <select
                id="product-category"
                className={styles.fieldControl}
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                required
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="product-price">
                Precio de lista <span>*</span>
              </label>
              <input
                id="product-price"
                className={styles.fieldControl}
                name="price"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                value={formData.price}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="product-stock">
                Stock inicial <span>*</span>
              </label>
              <input
                id="product-stock"
                className={styles.fieldControl}
                name="stock"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                value={formData.stock}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="product-discount">
                Descuento (%) <span>*</span>
              </label>
              <input
                id="product-discount"
                className={styles.fieldControl}
                name="discountPercentage"
                type="number"
                min="0"
                max="90"
                step="1"
                placeholder="0"
                value={formData.discountPercentage}
                onChange={handleInputChange}
                required
              />
              <p className={styles.fieldHint}>Rango permitido: 0% a 90%.</p>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="product-image-url">
              URL de imagen de portada
            </label>
            <input
              id="product-image-url"
              className={styles.fieldControl}
              name="imageUrl"
              placeholder="https://..."
              value={formData.imageUrl}
              onChange={handleInputChange}
            />
            <p className={styles.fieldHint}>Opcional. Si no se define, se usa la primera foto.</p>
          </div>

          <div className={styles.fileField}>
            <label htmlFor="modal-image-file">
              Agregar fotos desde escritorio
            </label>
            <input
              ref={fileInputRef}
              id="modal-image-file"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleImageChange}
            />
            <p className={styles.helper}>
              Formatos permitidos: JPG, PNG, WEBP, AVIF. Maximo 2MB por imagen.
            </p>
            {!!imageError && <p className={styles.error}>{imageError}</p>}
          </div>

          <div className={styles.previewSection}>
            <h3>Preview de imagenes</h3>

            <div className={styles.previewGrid}>
              {imageItems.map((item) => (
                <figure
                  key={item.id}
                  className={styles.previewItem}
                  draggable
                  onDragStart={() => handleDragStart(item.id)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => handleDrop(item.id)}
                >
                  <img
                    src={item.type === "existing" ? item.url : item.previewUrl}
                    alt={
                      item.type === "existing"
                        ? "Imagen existente"
                        : item.file.name
                    }
                  />
                  <figcaption>
                    <span>
                      {item.type === "existing" ? "Guardada" : "Nueva"}
                    </span>
                    <div className={styles.previewActions}>
                      <button
                        type="button"
                        className={
                          coverImageId === item.id ? styles.coverSelected : ""
                        }
                        onClick={() => setCoverImageId(item.id)}
                      >
                        Portada
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(item)}
                      >
                        Quitar
                      </button>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>

            {!imageItems.length && (
              <p className={styles.helper}>
                Aun no hay imagenes para este producto.
              </p>
            )}
            <p className={styles.helper}>
              Arrastra y suelta para ordenar. Marca una imagen como portada.
            </p>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="product-description">
              Descripcion
            </label>
            <textarea
              id="product-description"
              className={styles.fieldControl}
              name="description"
              rows="4"
              placeholder="Describe materiales, capacidad, acabado, etc."
              value={formData.description}
              onChange={handleInputChange}
            />
          </div>

          <div className={styles.actions}>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Guardando..."
                : mode === "edit"
                  ? "Guardar cambios"
                  : "Crear producto"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
          </div>
        </form>
    </Modal>
  );
}

export default EditModalProduct;
