import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import * as api from "../lib/apiOwner.js";
import { useData } from "../lib/util.js";
import { useSoloLectura } from "../lib/authOwner.jsx";
import TopBar from "../components/TopBar.jsx";
import Credencial from "../components/Credencial.jsx";
import Resumen from "../components/Resumen.jsx";
import ListaActividad from "../components/ListaActividad.jsx";

const TEMAS = [
  { id: "teal", nombre: "Teal" },
  { id: "coral", nombre: "Coral" },
  { id: "amarillo", nombre: "Amarillo" },
  { id: "navy", nombre: "Navy" },
];

export default function CentroDetail() {
  const { id } = useParams();
  const soloLectura = useSoloLectura();
  const { data: centros, reload: reloadCentros } = useData(() => api.getCentros(), []);
  const centro = centros?.find((c) => c.id === id);
  // Cada cambio hecho acá recarga el resumen y el historial del centro.
  const [version, setVersion] = useState(0);
  const huboCambios = () => { setVersion((v) => v + 1); reloadCentros(); };

  return (
    <div className="hq-screen">
      <TopBar />
      <div className="hq-top">
        <div>
          <Link to="/centros" className="hq-back">← Centros</Link>
          <h1>{centro?.nombre || "Centro"}</h1>
        </div>
      </div>
      {centro && <Resumen resumen={centro.resumen} />}
      <div className="hq-grid">
        <div className="hq-col">
          <FormCentro centroId={id} centro={centro} soloLectura={soloLectura} onGuardado={huboCambios} />
          {!soloLectura && <PanelContactos centroId={id} onCambio={huboCambios} />}
          <PanelActividad centroId={id} version={version} />
        </div>
        <div className="hq-col">
          <PanelProfesionales centroId={id} soloLectura={soloLectura} onCambio={huboCambios} />
          <PanelCentroAdmins centroId={id} soloLectura={soloLectura} onCambio={huboCambios} />
        </div>
      </div>
    </div>
  );
}

function FormCentro({ centroId, centro, soloLectura, onGuardado }) {
  const [nombre, setNombre] = useState(centro?.nombre || "");
  const [nombreCorto, setNombreCorto] = useState(centro?.nombreCorto || "");
  const [ciudad, setCiudad] = useState(centro?.ciudad || "");
  const [tema, setTema] = useState(centro?.tema || "teal");
  const [active, setActive] = useState(centro?.active ?? true);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Sincronizar cuando llegan los datos del centro (primera carga)
  useEffect(() => {
    if (centro && nombre === "" && centro.nombre) {
      setNombre(centro.nombre); setNombreCorto(centro.nombreCorto); setCiudad(centro.ciudad || ""); setTema(centro.tema); setActive(centro.active);
    }
    // eslint-disable-next-line
  }, [centro]);

  async function onSubmit(e) {
    e.preventDefault();
    setError(""); setMensaje(""); setGuardando(true);
    try {
      await api.actualizarCentro(centroId, { nombre, nombreCorto, ciudad, tema, active });
      setMensaje("Guardado.");
      onGuardado();
    } catch (err) {
      setError(err.message || "No se pudo guardar.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className="hq-card stack" onSubmit={onSubmit}>
      <h2>Información del centro</h2>
      <fieldset className="hq-fieldset stack" disabled={soloLectura}>
        <label>
          Nombre
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        </label>
        <div className="two">
          <label>
            Nombre corto
            <input value={nombreCorto} onChange={(e) => setNombreCorto(e.target.value)} />
          </label>
          <label>
            Ciudad
            <input value={ciudad} onChange={(e) => setCiudad(e.target.value)} />
          </label>
        </div>
        <div className="hq-temas">
          {TEMAS.map((t) => (
            <label key={t.id} className={tema === t.id ? "on" : ""}>
              <input type="radio" name="tema" checked={tema === t.id} onChange={() => setTema(t.id)} />
              <span className={`hq-sw t-${t.id}`} /> {t.nombre}
            </label>
          ))}
        </div>
        <label className="chk">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Centro activo
        </label>
      </fieldset>
      {error && <p className="hq-error">{error}</p>}
      {mensaje && <p className="hq-ok">{mensaje}</p>}
      {!soloLectura && <button type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar cambios"}</button>}
    </form>
  );
}

function PanelContactos({ centroId, onCambio }) {
  const { data: contactos, loading, reload } = useData(() => api.getContactos(centroId), [centroId]);
  const [nombre, setNombre] = useState("");
  const [cargo, setCargo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  async function agregar(e) {
    e.preventDefault();
    setError("");
    try {
      await api.crearContacto(centroId, { nombre, cargo, telefono, email });
      setNombre(""); setCargo(""); setTelefono(""); setEmail("");
      reload(); onCambio();
    } catch (err) {
      setError(err.message || "No se pudo agregar.");
    }
  }
  async function borrar(contactoId) {
    setError("");
    try {
      await api.borrarContacto(centroId, contactoId);
      reload(); onCambio();
    } catch (err) {
      setError(err.message || "No se pudo borrar.");
    }
  }

  return (
    <div className="hq-card stack">
      <h2>Contactos internos</h2>
      <p className="hq-muted hq-small">Para uso de Kinima, no lo ven las familias.</p>
      {loading && <p className="hq-muted">Cargando...</p>}
      {contactos && contactos.length > 0 && (
        <ul className="hq-admin-list">
          {contactos.map((c) => (
            <li key={c.id}>
              <div>
                <strong>{c.nombre}</strong>{c.cargo ? ` · ${c.cargo}` : ""}
                <div className="hq-muted hq-small">{[c.telefono, c.email].filter(Boolean).join(" · ")}</div>
              </div>
              <button className="hq-link-btn" onClick={() => borrar(c.id)}>Borrar</button>
            </li>
          ))}
        </ul>
      )}
      <form className="two" onSubmit={agregar}>
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" required />
        <input value={cargo} onChange={(e) => setCargo(e.target.value)} placeholder="Cargo (opcional)" />
        <input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Teléfono (opcional)" />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (opcional)" />
        <button type="submit">Agregar contacto</button>
      </form>
      {error && <p className="hq-error">{error}</p>}
    </div>
  );
}

function PanelActividad({ centroId, version }) {
  const { data: eventos, loading, error } = useData(() => api.getActividad({ centroId, limit: 25 }), [centroId, version]);
  return (
    <div className="hq-card stack">
      <h2>Historial del centro</h2>
      <p className="hq-muted hq-small">Qué se hizo y cuándo, desde HQ y desde el portal del centro. No muestra datos de pacientes ni de familias.</p>
      {loading && !eventos && <p className="hq-muted">Cargando...</p>}
      {error && <p className="hq-error">{error.message}</p>}
      {eventos && <ListaActividad eventos={eventos} />}
      <Link to={`/actividad?centro=${centroId}`} className="hq-small">Ver todo el historial →</Link>
    </div>
  );
}

/* Una cuenta de la lista (profesional o cuenta de comunicación), con sus acciones. */
function FilaCuenta({ cuenta, etiqueta, soloLectura, onResetear, onActivar }) {
  return (
    <li className={cuenta.active ? "" : "hq-cuenta-inactiva"}>
      <div>
        <strong>{cuenta.displayName}</strong> {etiqueta}
        {!cuenta.active && <span className="hq-tag hq-tag-off">desactivada</span>}
        <div className="hq-muted hq-small">{cuenta.email}</div>
      </div>
      {!soloLectura && (
        <div className="hq-acciones">
          {cuenta.active && <button className="hq-link-btn" onClick={onResetear}>Resetear contraseña</button>}
          <button className="hq-link-btn hq-link-quiet" onClick={onActivar}>{cuenta.active ? "Desactivar" : "Reactivar"}</button>
        </div>
      )}
    </li>
  );
}

function useCuentas({ cargar, resetear, activar, onCambio }) {
  const datos = useData(cargar.fn, cargar.deps);
  const [credencial, setCredencial] = useState(null);
  const [error, setError] = useState("");
  const [enviarMail, setEnviarMail] = useState(true);

  async function onResetear(cuenta) {
    setError(""); setCredencial(null);
    try {
      const r = await resetear(cuenta.id, { sendEmail: enviarMail });
      setCredencial({ titulo: "Contraseña nueva", email: cuenta.email, temporaryPassword: r.temporaryPassword, mail: r.mail });
      onCambio();
    } catch (err) { setError(err.message || "No se pudo resetear la contraseña."); }
  }
  async function onActivar(cuenta) {
    if (cuenta.active && !window.confirm(`¿Desactivar la cuenta de ${cuenta.displayName}? No va a poder entrar hasta que la reactives.`)) return;
    setError(""); setCredencial(null);
    try {
      await activar(cuenta.id, !cuenta.active);
      datos.reload(); onCambio();
    } catch (err) { setError(err.message || "No se pudo cambiar la cuenta."); }
  }
  return { ...datos, credencial, setCredencial, error, setError, enviarMail, setEnviarMail, onResetear, onActivar };
}

function CheckMail({ value, onChange }) {
  return (
    <label className="chk hq-small-chk">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      Enviar los accesos por mail
    </label>
  );
}

function PanelProfesionales({ centroId, soloLectura, onCambio }) {
  const c = useCuentas({
    cargar: { fn: () => api.getProfesionales(centroId), deps: [centroId] },
    resetear: api.resetearPasswordProfesional,
    activar: api.setProfesionalActivo,
    onCambio,
  });
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState("professional");

  async function crear(e) {
    e.preventDefault();
    c.setError(""); c.setCredencial(null);
    try {
      const r = await api.crearProfesional(centroId, { email, displayName, role, sendEmail: c.enviarMail });
      c.setCredencial({ titulo: "Creado", email: r.professional.email, temporaryPassword: r.temporaryPassword, mail: r.mail });
      setEmail(""); setDisplayName("");
      c.reload(); onCambio();
    } catch (err) {
      c.setError(err.message || "No se pudo crear.");
    }
  }

  return (
    <div className="hq-card stack">
      <h2>Profesionales</h2>
      {c.loading && !c.data && <p className="hq-muted">Cargando...</p>}
      {c.data && c.data.length === 0 && <p className="hq-muted">Todavía no hay profesionales.</p>}
      {c.data && c.data.length > 0 && (
        <ul className="hq-admin-list">
          {c.data.map((p) => (
            <FilaCuenta key={p.id} cuenta={p} soloLectura={soloLectura}
              etiqueta={p.role === "administrator" && <span className="hq-tag">admin</span>}
              onResetear={() => c.onResetear(p)} onActivar={() => c.onActivar(p)} />
          ))}
        </ul>
      )}
      {!soloLectura && (
        <form className="two" onSubmit={crear}>
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Nombre" required />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="professional">Profesional</option>
            <option value="administrator">Admin del centro (profesional)</option>
          </select>
          <CheckMail value={c.enviarMail} onChange={c.setEnviarMail} />
          <button type="submit">Crear profesional</button>
        </form>
      )}
      {c.error && <p className="hq-error">{c.error}</p>}
      <Credencial credencial={c.credencial} />
    </div>
  );
}

function PanelCentroAdmins({ centroId, soloLectura, onCambio }) {
  const c = useCuentas({
    cargar: { fn: () => api.getCentroAdmins(centroId), deps: [centroId] },
    resetear: api.resetearPasswordCentroAdmin,
    activar: api.setCentroAdminActivo,
    onCambio,
  });
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");

  async function crear(e) {
    e.preventDefault();
    c.setError(""); c.setCredencial(null);
    try {
      const r = await api.crearCentroAdmin(centroId, { email, displayName, sendEmail: c.enviarMail });
      c.setCredencial({ titulo: "Creado", email: r.centroAdmin.email, temporaryPassword: r.temporaryPassword, mail: r.mail });
      setEmail(""); setDisplayName("");
      c.reload(); onCambio();
    } catch (err) {
      c.setError(err.message || "No se pudo crear.");
    }
  }

  return (
    <div className="hq-card stack">
      <h2>Cuentas de centro (noticias / eventos)</h2>
      {c.loading && !c.data && <p className="hq-muted">Cargando...</p>}
      {c.data && c.data.length === 0 && <p className="hq-muted">Todavía no hay cuentas de comunicación.</p>}
      {c.data && c.data.length > 0 && (
        <ul className="hq-admin-list">
          {c.data.map((a) => (
            <FilaCuenta key={a.id} cuenta={a} soloLectura={soloLectura}
              onResetear={() => c.onResetear(a)} onActivar={() => c.onActivar(a)} />
          ))}
        </ul>
      )}
      {!soloLectura && (
        <form className="two" onSubmit={crear}>
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Nombre" required />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
          <CheckMail value={c.enviarMail} onChange={c.setEnviarMail} />
          <button type="submit">Crear cuenta de centro</button>
        </form>
      )}
      {c.error && <p className="hq-error">{c.error}</p>}
      <Credencial credencial={c.credencial} />
    </div>
  );
}
