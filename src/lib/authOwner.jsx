import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import * as apiOwner from "./apiOwner.js";

const AuthOwnerCtx = createContext(null);
const KEY = "kinima-hq-sesion";

function leer() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } }
function escribir(v) { try { v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch { /* sin almacenamiento */ } }

export function AuthOwnerProvider({ children }) {
  const [owner, setOwner] = useState(leer);
  const entrar = async (email, password) => {
    const o = await apiOwner.entrar(email, password);
    setOwner(o); escribir(o);
    return o;
  };
  const salir = () => { apiOwner.salir(); setOwner(null); escribir(null); };
  useEffect(() => {
    const vencida = () => { setOwner(null); escribir(null); };
    addEventListener("kinima:hq-sesion-vencida", vencida);
    return () => removeEventListener("kinima:hq-sesion-vencida", vencida);
  }, []);
  return <AuthOwnerCtx.Provider value={{ owner, entrar, salir }}>{children}</AuthOwnerCtx.Provider>;
}

export const useAuthOwner = () => useContext(AuthOwnerCtx);

export function RequireOwner({ children }) {
  const { owner } = useAuthOwner();
  const loc = useLocation();
  if (!owner) return <Navigate to="/ingresar" replace state={{ from: loc.pathname }} />;
  return children;
}

/* Cuenta de solo lectura (docentes, colaboradores): ve HQ pero no puede cambiar nada.
   La interfaz esconde los controles; el servidor igual rechaza cualquier cambio. */
export const useSoloLectura = () => useAuthOwner()?.owner?.role === "viewer";
