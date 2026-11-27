import { haceCuanto } from "../lib/util.js";

/* Resumen de un centro: solo cantidades y fechas, nunca datos de pacientes ni de familias. */
export default function Resumen({ resumen }) {
  if (!resumen) return null;
  const cantidades = [
    ["Pacientes", resumen.pacientes],
    ["Profesionales", resumen.profesionales],
    ["Consolas", resumen.consolas],
    ["Familias", resumen.familias],
  ];
  return (
    <div className="hq-resumen">
      {cantidades.map(([t, v]) => (
        <div key={t} className="hq-stat"><b>{v ?? 0}</b><span>{t}</span></div>
      ))}
      <div className="hq-stat hq-stat-fecha"><b>{haceCuanto(resumen.ultimaSesion)}</b><span>Última sesión de juego</span></div>
      <div className="hq-stat hq-stat-fecha"><b>{haceCuanto(resumen.ultimaAccion)}</b><span>Última acción en el portal</span></div>
    </div>
  );
}

export function ResumenCorto({ resumen }) {
  if (!resumen) return null;
  return (
    <span className="hq-row-resumen">
      {resumen.pacientes} pacientes · {resumen.profesionales} prof. · {resumen.consolas} consolas · últ. sesión: {haceCuanto(resumen.ultimaSesion).toLowerCase()}
    </span>
  );
}
