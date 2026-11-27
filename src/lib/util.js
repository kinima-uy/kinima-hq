import { useEffect, useState, useCallback } from "react";

export function useData(fn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const reload = useCallback(() => {
    let vivo = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn().then((data) => { if (vivo) setState({ data, loading: false, error: null }); })
      .catch((error) => { if (vivo) setState({ data: null, loading: false, error }); });
    return () => { vivo = false; };
    // eslint-disable-next-line
  }, deps);
  useEffect(() => reload(), [reload]);
  return { ...state, reload };
}

export function fecha(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("es-UY", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function fechaHora(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("es-UY", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function haceCuanto(iso) {
  if (!iso) return "Sin datos";
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Ayer";
  if (dias < 30) return `Hace ${dias} días`;
  return fecha(iso);
}
