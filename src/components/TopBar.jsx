import { Link, NavLink } from "react-router-dom";
import { useAuthOwner, useSoloLectura } from "../lib/authOwner.jsx";

export default function TopBar() {
  const { owner, salir } = useAuthOwner();
  const soloLectura = useSoloLectura();
  return (
    <div className="hq-topbar">
      <div className="hq-topbar-left">
        <Link to="/centros" className="hq-brand" aria-label="Kinima HQ, ir a Centros"><img src="/logo-navy.svg" alt="Kinima" /><span className="hq-brand-tag">HQ</span></Link>
        <nav className="hq-nav">
          <NavLink to="/centros">Centros</NavLink>
          <NavLink to="/actividad">Actividad</NavLink>
          <NavLink to="/cuentas">Cuentas</NavLink>
        </nav>
      </div>
      <div className="hq-topbar-right">
        {soloLectura && <span className="hq-tag hq-tag-lectura">Solo lectura</span>}
        <span className="hq-topbar-user">{owner?.displayName}</span>
        <button className="hq-link-btn" onClick={salir}>Salir</button>
      </div>
    </div>
  );
}
