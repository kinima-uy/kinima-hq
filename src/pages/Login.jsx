import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthOwner } from "../lib/authOwner.jsx";

export default function Login() {
  const { entrar } = useAuthOwner();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError(""); setCargando(true);
    try {
      await entrar(email, password);
      nav(loc.state?.from || "/centros", { replace: true });
    } catch (err) {
      setError(err.message || "No pudimos iniciar sesión.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="hq-login">
      <div className="hq-login-card">
        <div className="hq-login-brand"><img src="/logo-navy.svg" alt="Kinima" /><span className="hq-brand-tag">HQ</span></div>
        <p className="hq-login-sub">Panel de control de Kinima.</p>
        <form onSubmit={onSubmit}>
          <label>
            Correo
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </label>
          <label>
            Contraseña
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="hq-login-error">{error}</p>}
          <button type="submit" disabled={cargando}>{cargando ? "Entrando..." : "Entrar"}</button>
        </form>
      </div>
    </div>
  );
}
