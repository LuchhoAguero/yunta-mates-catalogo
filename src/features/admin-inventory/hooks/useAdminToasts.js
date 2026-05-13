import { useCallback, useEffect, useRef, useState } from "react";

export function useAdminToasts({
  isInventoryLoading,
  isCategoriesLoading,
  error,
  actionError,
  categoriesError,
  statusMessage,
  onStatusMessageShown,
}) {
  const [toasts, setToasts] = useState([]);
  const toastSequenceRef = useRef(0);
  const loadingToastIdsRef = useRef({ inventory: null, categories: null });
  const lastMessagesRef = useRef({
    error: "",
    actionError: "",
    categoriesError: "",
  });

  const removeToast = useCallback((toastId) => {
    setToasts((current) => current.filter((item) => item.id !== toastId));
  }, []);

  const pushToast = useCallback(
    (message, options = {}) => {
      if (!message) {
        return null;
      }

      const { type = "info", autoCloseMs = 3200 } = options;
      const toastId = `toast-${++toastSequenceRef.current}`;

      setToasts((current) => [...current, { id: toastId, type, message }]);

      if (autoCloseMs && autoCloseMs > 0) {
        window.setTimeout(() => {
          removeToast(toastId);
        }, autoCloseMs);
      }

      return toastId;
    },
    [removeToast],
  );

  useEffect(() => {
    const loadingId = loadingToastIdsRef.current.inventory;

    if (isInventoryLoading && !loadingId) {
      loadingToastIdsRef.current.inventory = pushToast(
        "Cargando inventario...",
        {
          type: "loading",
          autoCloseMs: 0,
        },
      );
      return;
    }

    if (!isInventoryLoading && loadingId) {
      removeToast(loadingId);
      loadingToastIdsRef.current.inventory = null;
    }
  }, [isInventoryLoading, pushToast, removeToast]);

  useEffect(() => {
    const loadingId = loadingToastIdsRef.current.categories;

    if (isCategoriesLoading && !loadingId) {
      loadingToastIdsRef.current.categories = pushToast(
        "Cargando categorias...",
        {
          type: "loading",
          autoCloseMs: 0,
        },
      );
      return;
    }

    if (!isCategoriesLoading && loadingId) {
      removeToast(loadingId);
      loadingToastIdsRef.current.categories = null;
    }
  }, [isCategoriesLoading, pushToast, removeToast]);

  useEffect(() => {
    if (error && error !== lastMessagesRef.current.error) {
      pushToast(error, { type: "error", autoCloseMs: 4400 });
      lastMessagesRef.current.error = error;
    }

    if (!error) {
      lastMessagesRef.current.error = "";
    }
  }, [error, pushToast]);

  useEffect(() => {
    if (actionError && actionError !== lastMessagesRef.current.actionError) {
      pushToast(actionError, { type: "error", autoCloseMs: 4400 });
      lastMessagesRef.current.actionError = actionError;
    }

    if (!actionError) {
      lastMessagesRef.current.actionError = "";
    }
  }, [actionError, pushToast]);

  useEffect(() => {
    if (
      categoriesError &&
      categoriesError !== lastMessagesRef.current.categoriesError
    ) {
      pushToast(categoriesError, { type: "error", autoCloseMs: 4400 });
      lastMessagesRef.current.categoriesError = categoriesError;
    }

    if (!categoriesError) {
      lastMessagesRef.current.categoriesError = "";
    }
  }, [categoriesError, pushToast]);

  useEffect(() => {
    if (!statusMessage) {
      return;
    }

    pushToast(statusMessage, { type: "success", autoCloseMs: 3200 });
    onStatusMessageShown?.();
  }, [statusMessage, pushToast, onStatusMessageShown]);

  return {
    toasts,
    pushToast,
    removeToast,
  };
}
