import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthOwnerProvider, RequireOwner } from "./lib/authOwner.jsx";
import Login from "./pages/Login.jsx";
import Centros from "./pages/Centros.jsx";
import CentroDetail from "./pages/CentroDetail.jsx";
import Actividad from "./pages/Actividad.jsx";
import Cuentas from "./pages/Cuentas.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthOwnerProvider>
        <Routes>
          <Route path="/ingresar" element={<Login />} />
          <Route path="/centros" element={<RequireOwner><Centros /></RequireOwner>} />
          <Route path="/centros/:id" element={<RequireOwner><CentroDetail /></RequireOwner>} />
          <Route path="/actividad" element={<RequireOwner><Actividad /></RequireOwner>} />
          <Route path="/cuentas" element={<RequireOwner><Cuentas /></RequireOwner>} />
          <Route path="/" element={<Navigate to="/centros" replace />} />
          <Route path="*" element={<Navigate to="/centros" replace />} />
        </Routes>
      </AuthOwnerProvider>
    </BrowserRouter>
  </StrictMode>
);
