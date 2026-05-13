import Button from "../Button/Button";
import styles from "./ImageGalleryModal.module.scss";

function ImageGalleryModal({
  gallery,
  onClose,
  onMove,
  onSelectIndex,
  counterLabel = "Foto",
  previousLabel = "Anterior",
  nextLabel = "Siguiente",
}) {
  if (!gallery?.isOpen) {
    return null;
  }

  const images = gallery.images || [];
  const currentImage = images[gallery.index] || "";

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label={gallery.title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <h2>{gallery.title}</h2>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
        </header>

        <div className={styles.body}>
          <button
            type="button"
            className={styles.navButton}
            onClick={() => onMove("prev")}
            aria-label={previousLabel}
            disabled={images.length < 2}
          >
            {"<"}
          </button>
          <img
            src={currentImage}
            alt={`${gallery.title} - ${counterLabel.toLowerCase()} ${gallery.index + 1}`}
          />
          <button
            type="button"
            className={styles.navButton}
            onClick={() => onMove("next")}
            aria-label={nextLabel}
            disabled={images.length < 2}
          >
            {">"}
          </button>
        </div>

        <p className={styles.counter}>
          {counterLabel} {gallery.index + 1} de {images.length}
        </p>

        {images.length > 1 && (
          <div className={styles.thumbs}>
            {images.map((imageUrl, index) => (
              <button
                key={`${imageUrl}-${index}`}
                type="button"
                className={gallery.index === index ? styles.activeThumb : ""}
                onClick={() => onSelectIndex(index)}
              >
                <img
                  src={imageUrl}
                  alt={`${gallery.title} miniatura ${index + 1}`}
                />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ImageGalleryModal;
