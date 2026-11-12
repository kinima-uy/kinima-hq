import { NavLink } from "react-router-dom";
import { useAuthOwner } from "../lib/authOwner.jsx";

export default function TopBar() {
  const { owner, salir } = useAuthOwner();
  return (
    <div className="hq-topbar">
      <NavLink to="/centros" className="hq-topbar-brand">Kinima · HQ</NavLink>
      <div className="hq-topbar-right">
        <span className="hq-topbar-user">{owner?.displayName}</span>
        <button className="hq-link-btn" onClick={salir}>Salir</button>
      </div>
    </div>
  );
}
