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
  // Solo una sesión vencida o desactivada cierra la sesión; una contraseña equivocada (invalid_credentials) no.
  if (res.status === 401 && data?.error?.code === "unauthorized") {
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
  return { id: c.id, slug: c.slug, nombre: c.nombre, nombreCorto: c.nombreCorto, tema: c.tema, ciudad: c.ciudad, active: c.active, resumen: c.resumen || null };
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
  return professionals.map((p) => ({ id: p.id, email: p.email, displayName: p.displayName, role: p.role, active: p.active !== false }));
}
export async function crearProfesional(centroId, { email, displayName, role, sendEmail }) {
  const { professional, temporaryPassword, mail } = await req(`/centros/${centroId}/professionals`, { method: "POST", body: { email, displayName, role, sendEmail } });
  return { professional, temporaryPassword, mail };
}
export async function resetearPasswordProfesional(professionalId, { sendEmail } = {}) {
  return req(`/professionals/${professionalId}/reset-password`, { method: "POST", body: { sendEmail: !!sendEmail } });
}
export async function setProfesionalActivo(professionalId, active) {
  await req(`/professionals/${professionalId}`, { method: "PATCH", body: { active } });
  return { ok: true };
}

export async function getCentroAdmins(centroId) {
  const { centroAdmins } = await req(`/centros/${centroId}/centro-admins`);
  return centroAdmins.map((a) => ({ ...a, active: a.active !== false }));
}
export async function crearCentroAdmin(centroId, { email, displayName, sendEmail }) {
  const { centroAdmin, temporaryPassword, mail } = await req("/centro-admins", { method: "POST", body: { centroId, email, displayName, sendEmail } });
  return { centroAdmin, temporaryPassword, mail };
}
export async function resetearPasswordCentroAdmin(centroAdminId, { sendEmail } = {}) {
  return req(`/centro-admins/${centroAdminId}/reset-password`, { method: "POST", body: { sendEmail: !!sendEmail } });
}
export async function setCentroAdminActivo(centroAdminId, active) {
  await req(`/centro-admins/${centroAdminId}`, { method: "PATCH", body: { active } });
  return { ok: true };
}

/* Historial: acciones hechas desde HQ y actividad de los centros (solo qué se hizo y cuándo). */
export async function getActividad({ centroId, limit } = {}) {
  const q = new URLSearchParams();
  if (centroId) q.set("centroId", centroId);
  if (limit) q.set("limit", String(limit));
  const { events } = await req(`/activity${q.toString() ? `?${q}` : ""}`);
  return events;
}

/* Cuentas de HQ: dueñas y cuentas de solo lectura (docentes, colaboradores). */
export async function getCuentasHQ() {
  const { owners } = await req("/owners");
  return owners;
}
export async function crearCuentaHQ({ email, displayName, role, sendEmail }) {
  return req("/owners", { method: "POST", body: { email, displayName, role, sendEmail } });
}
export async function setCuentaHQActiva(ownerId, active) {
  await req(`/owners/${ownerId}`, { method: "PATCH", body: { active } });
  return { ok: true };
}
export async function resetearPasswordCuentaHQ(ownerId, { sendEmail } = {}) {
  return req(`/owners/${ownerId}/reset-password`, { method: "POST", body: { sendEmail: !!sendEmail } });
}
export async function cambiarMiPassword(currentPassword, newPassword) {
  await req("/me/password", { method: "POST", body: { currentPassword, newPassword } });
  return { ok: true };
}
