import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../../components/ui/Button/Button";
import { supabaseClient } from "../../../services/supabase/supabaseClient";
import styles from "./AdminLoginPage.module.scss";

function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!supabaseClient) {
      setError("Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.");
      return;
    }

    setIsSubmitting(true);

    const { error: signInError } = await supabaseClient.auth.signInWithPassword(
      {
        email: email.trim(),
        password,
      },
    );

    setIsSubmitting(false);

    if (!signInError) {
      navigate("/admin/inventario");
      return;
    }

    setError("Credenciales invalidas o usuario inexistente.");
  };

  return (
    <main className={styles.page}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1>Ingreso Admin</h1>

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="password">Contrasena</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {error && <p className={styles.error}>{error}</p>}

        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Ingresando..." : "Entrar"}
        </Button>
      </form>
    </main>
  );
}

export default AdminLoginPage;
