import { useState } from "react";
import * as api from "../lib/apiOwner.js";
import { useData, fecha } from "../lib/util.js";
import { useAuthOwner, useSoloLectura } from "../lib/authOwner.jsx";
import TopBar from "../components/TopBar.jsx";
import Credencial from "../components/Credencial.jsx";

export default function Cuentas() {
  const soloLectura = useSoloLectura();
  return (
    <div className="hq-screen">
      <TopBar />
      <div className="hq-top"><h1>Cuentas de HQ</h1></div>
      <div className="hq-grid">
        <div className="hq-col">
          {soloLectura ? (
            <div className="hq-card stack">
              <h2>Tu cuenta es de solo lectura</h2>
              <p className="hq-muted">Podés recorrer los centros, su resumen y el historial, pero no crear ni cambiar nada. Si necesitás hacer un cambio, pedíselo a Sol o a Caro.</p>
            </div>
          ) : <PanelCuentasHQ />}
        </div>
        <div className="hq-col">
          <MiContrasena />
        </div>
      </div>
    </div>
  );
}

const ROLES = { owner: "Dueña", viewer: "Solo lectura" };

function PanelCuentasHQ() {
  const { owner: yo } = useAuthOwner();
  const { data: cuentas, loading, reload } = useData(() => api.getCuentasHQ(), []);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState("viewer");
  const [enviarMail, setEnviarMail] = useState(true);
  const [credencial, setCredencial] = useState(null);
  const [error, setError] = useState("");

  async function crear(e) {
    e.preventDefault();
    setError(""); setCredencial(null);
    try {
      const r = await api.crearCuentaHQ({ email, displayName, role, sendEmail: enviarMail });
      setCredencial({ titulo: "Creada", email: r.owner.email, temporaryPassword: r.temporaryPassword, mail: r.mail });
      setEmail(""); setDisplayName("");
      reload();
    } catch (err) { setError(err.message || "No se pudo crear la cuenta."); }
  }
  async function resetear(c) {
    setError(""); setCredencial(null);
    try {
      const r = await api.resetearPasswordCuentaHQ(c.id, { sendEmail: enviarMail });
      setCredencial({ titulo: "Contraseña nueva", email: c.email, temporaryPassword: r.temporaryPassword, mail: r.mail });
    } catch (err) { setError(err.message || "No se pudo resetear la contraseña."); }
  }
  async function activar(c) {
    if (c.active && !window.confirm(`¿Desactivar la cuenta de ${c.displayName}? No va a poder entrar a HQ hasta que la reactives.`)) return;
    setError(""); setCredencial(null);
    try { await api.setCuentaHQActiva(c.id, !c.active); reload(); } catch (err) { setError(err.message || "No se pudo cambiar la cuenta."); }
  }

  return (
    <div className="hq-card stack">
      <h2>Dueñas y cuentas de solo lectura</h2>
      <p className="hq-muted hq-small">Las cuentas de solo lectura son para docentes o colaboradores: ven los centros, su resumen y el historial, pero no pueden cambiar nada ni ven los contactos internos.</p>
      {loading && !cuentas && <p className="hq-muted">Cargando...</p>}
      {cuentas && (
        <ul className="hq-admin-list">
          {cuentas.map((c) => (
            <li key={c.id} className={c.active ? "" : "hq-cuenta-inactiva"}>
              <div>
                <strong>{c.displayName}</strong>{c.id === yo?.id && " (vos)"}
                <span className={`hq-tag ${c.role === "viewer" ? "hq-tag-lectura" : ""}`}>{ROLES[c.role] || c.role}</span>
                {!c.active && <span className="hq-tag hq-tag-off">desactivada</span>}
                <div className="hq-muted hq-small">{c.email} · desde {fecha(c.createdAt)}</div>
              </div>
              {c.id !== yo?.id && (
                <div className="hq-acciones">
                  {c.active && <button className="hq-link-btn" onClick={() => resetear(c)}>Resetear contraseña</button>}
                  <button className="hq-link-btn hq-link-quiet" onClick={() => activar(c)}>{c.active ? "Desactivar" : "Reactivar"}</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <form className="two" onSubmit={crear}>
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Nombre" required />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="viewer">Solo lectura</option>
          <option value="owner">Dueña</option>
        </select>
        <label className="chk hq-small-chk">
          <input type="checkbox" checked={enviarMail} onChange={(e) => setEnviarMail(e.target.checked)} />
          Enviar los accesos por mail
        </label>
        <button type="submit">Crear cuenta de HQ</button>
      </form>
      {error && <p className="hq-error">{error}</p>}
      <Credencial credencial={credencial} />
    </div>
  );
}

function MiContrasena() {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError(""); setMensaje("");
    if (nueva.length < 12) { setError("La contraseña nueva debe tener al menos 12 caracteres."); return; }
    if (nueva !== repetida) { setError("Las dos contraseñas nuevas no coinciden."); return; }
    setGuardando(true);
    try {
      await api.cambiarMiPassword(actual, nueva);
      setActual(""); setNueva(""); setRepetida("");
      setMensaje("Listo, tu contraseña quedó cambiada.");
    } catch (err) {
      setError(err.message || "No se pudo cambiar la contraseña.");
    } finally { setGuardando(false); }
  }

  return (
    <form className="hq-card stack" onSubmit={onSubmit}>
      <h2>Cambiar mi contraseña</h2>
      <label>Contraseña actual<input type="password" value={actual} onChange={(e) => setActual(e.target.value)} autoComplete="current-password" required /></label>
      <label>Contraseña nueva (mínimo 12 caracteres)<input type="password" value={nueva} onChange={(e) => setNueva(e.target.value)} autoComplete="new-password" required /></label>
      <label>Repetir contraseña nueva<input type="password" value={repetida} onChange={(e) => setRepetida(e.target.value)} autoComplete="new-password" required /></label>
      {error && <p className="hq-error">{error}</p>}
      {mensaje && <p className="hq-ok">{mensaje}</p>}
      <button type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Cambiar contraseña"}</button>
    </form>
  );
}
