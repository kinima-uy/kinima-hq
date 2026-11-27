import { useSearchParams } from "react-router-dom";
import * as api from "../lib/apiOwner.js";
import { useData } from "../lib/util.js";
import TopBar from "../components/TopBar.jsx";
import ListaActividad from "../components/ListaActividad.jsx";

/* Historial de actividad: acciones hechas desde HQ y desde los portales de los centros. */
export default function Actividad() {
  const [params, setParams] = useSearchParams();
  const centroId = params.get("centro") || "";
  const { data: centros } = useData(() => api.getCentros(), []);
  const { data: eventos, loading, error, reload } = useData(() => api.getActividad({ centroId: centroId || undefined, limit: 150 }), [centroId]);

  return (
    <div className="hq-screen">
      <TopBar />
      <div className="hq-top">
        <div>
          <h1>Actividad</h1>
          <p className="hq-muted hq-small">Las últimas 150 acciones: quién hizo qué y cuándo. No muestra datos de pacientes ni de familias.</p>
        </div>
        <div className="hq-filtros">
          <select value={centroId} onChange={(e) => setParams(e.target.value ? { centro: e.target.value } : {})}>
            <option value="">Todos los centros</option>
            {centros?.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <button className="hq-btn-sec" onClick={reload}>Actualizar</button>
        </div>
      </div>
      <div className="hq-card">
        {loading && !eventos && <p className="hq-muted">Cargando...</p>}
        {error && <p className="hq-error">{error.message}</p>}
        {eventos && <ListaActividad eventos={eventos} mostrarCentro={!centroId} />}
      </div>
    </div>
  );
}
