import { accion } from "../lib/acciones.js";
import { fechaHora } from "../lib/util.js";

export default function ListaActividad({ eventos, mostrarCentro = false }) {
  if (!eventos.length) return <p className="hq-muted">Todavía no hay actividad registrada.</p>;
  return (
    <ul className="hq-actividad">
      {eventos.map((e) => (
        <li key={e.id}>
          <span className={`hq-origen hq-origen-${e.actor.type}`}>{e.actor.type === "hq" ? "HQ" : "Centro"}</span>
          <div>
            <div><strong>{e.actor.name || "Una cuenta"}</strong> {accion(e.action)}{e.details?.email ? ` · ${e.details.email}` : ""}</div>
            <div className="hq-muted hq-small">{fechaHora(e.occurredAt)}{mostrarCentro && e.centro ? ` · ${e.centro.nombre}` : ""}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
