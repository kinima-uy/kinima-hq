import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import * as api from "../lib/apiOwner.js";
import { useData } from "../lib/util.js";
import TopBar from "../components/TopBar.jsx";

const TEMAS = [
  { id: "teal", nombre: "Teal" },
  { id: "coral", nombre: "Coral" },
  { id: "amarillo", nombre: "Amarillo" },
  { id: "navy", nombre: "Navy" },
];

export default function CentroDetail() {
  const { id } = useParams();
  const { data: centros, reload: reloadCentros } = useData(() => api.getCentros(), []);
  const centro = centros?.find((c) => c.id === id);

  return (
    <div className="hq-screen">
      <TopBar />
      <div className="hq-top">
        <div>
          <Link to="/centros" className="hq-back">← Centros</Link>
          <h1>{centro?.nombre || "Centro"}</h1>
        </div>
      </div>
      <div className="hq-grid">
        <div className="hq-col">
          <FormCentro centroId={id} centro={centro} onGuardado={reloadCentros} />
          <PanelContactos centroId={id} />
        </div>
        <div className="hq-col">
          <PanelProfesionales centroId={id} />
          <PanelCentroAdmins centroId={id} />
        </div>
      </div>
    </div>
  );
}

function FormCentro({ centroId, centro, onGuardado }) {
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
      {error && <p className="hq-error">{error}</p>}
      {mensaje && <p className="hq-ok">{mensaje}</p>}
      <button type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar cambios"}</button>
    </form>
  );
}

function PanelContactos({ centroId }) {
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
      reload();
    } catch (err) {
      setError(err.message || "No se pudo agregar.");
    }
  }
  async function borrar(contactoId) {
    await api.borrarContacto(centroId, contactoId);
    reload();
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

function PanelProfesionales({ centroId }) {
  const { data: profesionales, loading, reload } = useData(() => api.getProfesionales(centroId), [centroId]);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState("professional");
  const [credencial, setCredencial] = useState(null);
  const [error, setError] = useState("");

  async function crear(e) {
    e.preventDefault();
    setError(""); setCredencial(null);
    try {
      const r = await api.crearProfesional(centroId, { email, displayName, role });
      setCredencial({ email: r.professional.email, temporaryPassword: r.temporaryPassword });
      setEmail(""); setDisplayName("");
      reload();
    } catch (err) {
      setError(err.message || "No se pudo crear.");
    }
  }

  return (
    <div className="hq-card stack">
      <h2>Profesionales</h2>
      {loading && <p className="hq-muted">Cargando...</p>}
      {profesionales && profesionales.length > 0 && (
        <ul className="hq-admin-list">
          {profesionales.map((p) => (
            <li key={p.id}>
              <div>
                <strong>{p.displayName}</strong> {p.role === "administrator" && <span className="hq-tag">admin</span>}
                <div className="hq-muted hq-small">{p.email}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form className="two" onSubmit={crear}>
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Nombre" required />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="professional">Profesional</option>
          <option value="administrator">Admin del centro (profesional)</option>
        </select>
        <button type="submit">Crear profesional</button>
      </form>
      {error && <p className="hq-error">{error}</p>}
      {credencial && (
        <p className="hq-ok">Creado: <strong>{credencial.email}</strong> / contraseña temporal: <code>{credencial.temporaryPassword}</code></p>
      )}
    </div>
  );
}

function PanelCentroAdmins({ centroId }) {
  const { data: admins, loading, reload } = useData(() => api.getCentroAdmins(centroId), [centroId]);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [credencial, setCredencial] = useState(null);
  const [error, setError] = useState("");

  async function crear(e) {
    e.preventDefault();
    setError(""); setCredencial(null);
    try {
      const r = await api.crearCentroAdmin(centroId, { email, displayName });
      setCredencial({ email: r.centroAdmin.email, temporaryPassword: r.temporaryPassword });
      setEmail(""); setDisplayName("");
      reload();
    } catch (err) {
      setError(err.message || "No se pudo crear.");
    }
  }
  async function resetear(adminId) {
    const temporaryPassword = await api.resetearPasswordCentroAdmin(adminId);
    setCredencial({ email: admins.find((a) => a.id === adminId)?.email, temporaryPassword });
  }

  return (
    <div className="hq-card stack">
      <h2>Cuentas de centro (noticias / eventos)</h2>
      {loading && <p className="hq-muted">Cargando...</p>}
      {admins && admins.length > 0 && (
        <ul className="hq-admin-list">
          {admins.map((a) => (
            <li key={a.id}>
              <div>
                <strong>{a.displayName}</strong>
                <div className="hq-muted hq-small">{a.email}</div>
              </div>
              <button className="hq-link-btn" onClick={() => resetear(a.id)}>Resetear contraseña</button>
            </li>
          ))}
        </ul>
      )}
      <form className="two" onSubmit={crear}>
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Nombre" required />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <button type="submit">Crear cuenta de centro</button>
      </form>
      {error && <p className="hq-error">{error}</p>}
      {credencial && (
        <p className="hq-ok">Creado: <strong>{credencial.email}</strong> / contraseña temporal: <code>{credencial.temporaryPassword}</code></p>
      )}
    </div>
  );
}
