import { useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../lib/apiOwner.js";
import { useData } from "../lib/util.js";
import TopBar from "../components/TopBar.jsx";
import { ResumenCorto } from "../components/Resumen.jsx";
import { useSoloLectura } from "../lib/authOwner.jsx";

export default function Centros() {
  const { data: centros, loading, error, reload } = useData(() => api.getCentros(), []);
  const [abierto, setAbierto] = useState(false);
  const soloLectura = useSoloLectura();

  return (
    <div className="hq-screen">
      <TopBar />
      <div className="hq-top">
        <h1>Centros</h1>
        {!soloLectura && <button onClick={() => setAbierto((v) => !v)}>{abierto ? "Cancelar" : "+ Nuevo centro"}</button>}
      </div>
      {abierto && !soloLectura && <FormNuevoCentro onCreado={() => { setAbierto(false); reload(); }} />}
      {loading && <p className="hq-muted">Cargando...</p>}
      {error && <p className="hq-error">{error.message}</p>}
      {centros && (
        <div className="hq-list">
          {centros.length === 0 && <p className="hq-muted">Todavía no hay centros.</p>}
          {centros.map((c) => (
            <Link key={c.id} to={`/centros/${c.id}`} className={`hq-row ${c.active ? "" : "hq-row-inactivo"}`}>
              <span className={`hq-sw t-${c.tema}`} />
              <span className="hq-row-nombre">{c.nombre}</span>
              <span className="hq-row-slug">{c.slug}</span>
              {c.ciudad && <span className="hq-row-ciudad">{c.ciudad}</span>}
              <ResumenCorto resumen={c.resumen} />
              {!c.active && <span className="hq-tag-inactivo">Inactivo</span>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function FormNuevoCentro({ onCreado }) {
  const [nombre, setNombre] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError(""); setGuardando(true);
    try {
      await api.crearCentro({ nombre, slug });
      onCreado();
    } catch (err) {
      setError(err.message || "No se pudo crear el centro.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className="hq-card hq-form-inline" onSubmit={onSubmit}>
      <label>
        Nombre del centro
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Centro Rehabilita" required />
      </label>
      <label>
        Slug (identificador, sin espacios)
        <input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="ej: rehabilita" required />
      </label>
      {error && <p className="hq-error">{error}</p>}
      <button type="submit" disabled={guardando}>{guardando ? "Creando..." : "Crear centro"}</button>
    </form>
  );
}
