/*
 * Conexión con la API central de Kinima para el panel de dueñas (HQ). Token propio, separado del
 * de profesionales, centro_admins y familias: una dueña tiene control total sobre todos los
 * centros, pero esta sesión nunca sirve para entrar como profesional ni como centro_admin.
 */
const API = ["localhost", "127.0.0.1"].includes(location.hostname) ? "/api/v1/owner" : "https://api.kinima.uy/api/v1/owner";
const KEY = "kinima-hq-token";
let token = (() => { try { return sessionStorage.getItem(KEY); } catch { return null; } })();
const guardarToken = (t) => { token = t; try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch { /* sin almacenamiento */ } };

async function req(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: { ...(body ? { "content-type": "application/json" } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/auth/login") {
    guardarToken(null);
    window.dispatchEvent(new Event("kinima:hq-sesion-vencida"));
  }
  if (!res.ok) throw Object.assign(new Error(data?.error?.message || "Algo salió mal en el servidor."), { status: res.status, code: data?.error?.code });
  return data;
}

export async function entrar(email, password) {
  const r = await req("/auth/login", { method: "POST", body: { email: email.trim(), password } });
  guardarToken(r.accessToken);
  return r.owner;
}
export const salir = () => guardarToken(null);
export const hayToken = () => !!token;

function mapCentro(c) {
  return { id: c.id, slug: c.slug, nombre: c.nombre, nombreCorto: c.nombreCorto, tema: c.tema, ciudad: c.ciudad, active: c.active };
}

export async function getCentros() {
  const { centros } = await req("/centros");
  return centros.map(mapCentro);
}
export async function crearCentro({ slug, nombre, nombreCorto }) {
  const { centro } = await req("/centros", { method: "POST", body: { slug, nombre, nombreCorto } });
  return mapCentro(centro);
}
export async function actualizarCentro(centroId, campos) {
  await req(`/centros/${centroId}`, { method: "PATCH", body: campos });
  return { ok: true };
}

export async function getContactos(centroId) {
  const { contactos } = await req(`/centros/${centroId}/contactos`);
  return contactos;
}
export async function crearContacto(centroId, contacto) {
  const { contacto: creado } = await req(`/centros/${centroId}/contactos`, { method: "POST", body: contacto });
  return creado;
}
export async function borrarContacto(centroId, contactoId) {
  await req(`/centros/${centroId}/contactos/${contactoId}`, { method: "DELETE" });
  return { ok: true };
}

export async function getProfesionales(centroId) {
  const { professionals } = await req(`/centros/${centroId}/professionals`);
  return professionals.map((p) => ({ id: p.id, email: p.email, displayName: p.displayName, role: p.role }));
}
export async function crearProfesional(centroId, { email, displayName, role }) {
  const { professional, temporaryPassword } = await req(`/centros/${centroId}/professionals`, { method: "POST", body: { email, displayName, role } });
  return { professional: { id: professional.id, email: professional.email, displayName: professional.displayName, role: professional.role }, temporaryPassword };
}

export async function getCentroAdmins(centroId) {
  const { centroAdmins } = await req(`/centros/${centroId}/centro-admins`);
  return centroAdmins;
}
export async function crearCentroAdmin(centroId, { email, displayName }) {
  const { centroAdmin, temporaryPassword } = await req("/centro-admins", { method: "POST", body: { centroId, email, displayName } });
  return { centroAdmin, temporaryPassword };
}
export async function resetearPasswordCentroAdmin(centroAdminId) {
  const { temporaryPassword } = await req(`/centro-admins/${centroAdminId}/reset-password`, { method: "POST" });
  return temporaryPassword;
}
