const MAIL = {
  sent: "Le enviamos los accesos por mail.",
  not_configured: "El envío por mail todavía no está configurado en el servidor: copiá la contraseña y pasásela a mano.",
  failed: "No se pudo enviar el mail: copiá la contraseña y pasásela a mano.",
};

/* Muestra la contraseña temporal recién creada o reseteada, y si el mail salió o no. */
export default function Credencial({ credencial }) {
  if (!credencial) return null;
  return (
    <div className="hq-ok">
      <div>{credencial.titulo || "Listo"}: <strong>{credencial.email}</strong> / contraseña temporal: <code>{credencial.temporaryPassword}</code></div>
      {MAIL[credencial.mail] && <div className="hq-small">{MAIL[credencial.mail]}</div>}
    </div>
  );
}
