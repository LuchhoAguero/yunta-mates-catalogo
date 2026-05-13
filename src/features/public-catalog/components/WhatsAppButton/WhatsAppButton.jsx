import styles from "./WhatsAppButton.module.scss";

function sanitizePhoneNumber(value) {
  return String(value || "").replace(/\D/g, "");
}

function WhatsAppButton({
  phoneNumber,
  defaultMessage = "Hola! Quiero consultar por productos del catalogo.",
  label = "Contactar por WhatsApp",
}) {
  const safePhoneNumber = sanitizePhoneNumber(phoneNumber);
  const safeMessage = encodeURIComponent(defaultMessage.trim());
  const href = safePhoneNumber
    ? `https://wa.me/${safePhoneNumber}?text=${safeMessage}`
    : `https://wa.me/?text=${safeMessage}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={styles.button}
      aria-label={label}
      title={label}
    >
      <span className={styles.icon} aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="currentColor">
          <path d="M16 3C8.8 3 3 8.7 3 15.7c0 2.4.7 4.7 2 6.7L3 29l6.8-1.8c1.9 1 4 1.6 6.2 1.6 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.3c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4 .9.9-3.9-.3-.4a10.3 10.3 0 0 1-1.6-5.5C5.2 10 10 5.2 16 5.2s10.8 4.8 10.8 10.5S22 26.3 16 26.3z" />
          <path d="M21.6 18.6c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-1.8-.8-3-2.7-3.2-3-.2-.3 0-.5.1-.6.1-.1.3-.4.5-.6.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 3 4.4 4.1.6.3 1.1.5 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.8-.7 2.1-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3z" />
        </svg>
      </span>
      <span className={styles.label}>WhatsApp</span>
    </a>
  );
}

export default WhatsAppButton;
