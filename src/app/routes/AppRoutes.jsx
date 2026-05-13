import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import LoadingOverlay from "../../components/ui/LoadingOverlay/LoadingOverlay";
import AdminInventoryPage from "../../features/admin-inventory/pages/AdminInventoryPage";
import AdminLoginPage from "../../features/auth/pages/AdminLoginPage";
import MatesPage from "../../features/public-catalog/pages/MatesPage";
import { supabaseClient } from "../../services/supabase/supabaseClient";

function ProtectedRoute({ children }) {
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const syncSession = async () => {
      if (!supabaseClient) {
        if (isMounted) {
          setIsAuthenticated(false);
          setIsCheckingSession(false);
        }

        return;
      }

      const {
        data: { session },
      } = await supabaseClient.auth.getSession();

      if (isMounted) {
        setIsAuthenticated(Boolean(session));
        setIsCheckingSession(false);
      }
    };

    syncSession();

    const { data: authListener } =
      supabaseClient?.auth.onAuthStateChange((_event, session) => {
        setIsAuthenticated(Boolean(session));
      }) || {};

    return () => {
      isMounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, []);

  if (isCheckingSession) {
    return <LoadingOverlay fullscreen label="Validando sesion..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

function GuestAdminRoute({ children }) {
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const syncSession = async () => {
      if (!supabaseClient) {
        if (isMounted) {
          setIsAuthenticated(false);
          setIsCheckingSession(false);
        }

        return;
      }

      const {
        data: { session },
      } = await supabaseClient.auth.getSession();

      if (isMounted) {
        setIsAuthenticated(Boolean(session));
        setIsCheckingSession(false);
      }
    };

    syncSession();

    const { data: authListener } =
      supabaseClient?.auth.onAuthStateChange((_event, session) => {
        setIsAuthenticated(Boolean(session));
      }) || {};

    return () => {
      isMounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, []);

  if (isCheckingSession) {
    return <LoadingOverlay fullscreen label="Validando sesion..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/admin/inventario" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/catalogo/mates" replace />} />

      <Route path="/catalogo/mates" element={<MatesPage />} />

      <Route
        path="/admin/login"
        element={
          <GuestAdminRoute>
            <AdminLoginPage />
          </GuestAdminRoute>
        }
      />
      <Route
        path="/admin/inventario"
        element={
          <ProtectedRoute>
            <AdminInventoryPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/catalogo/mates" replace />} />
    </Routes>
  );
}

export default AppRoutes;
