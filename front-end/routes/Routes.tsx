
import { Routes, Route } from "react-router-dom";

import Login from "../src/pages/Login/Login";
import Cadastro from "../src/pages/Cadastro/Cadastro";
import Arquivos from "../src/pages/Arquivos/Arquivos";

import RotaPrivada from "../src/components/RotaPrivada";

function AppRoutes() {
  return (
    <Routes>
      {/* Rotas públicas */}
      <Route path="/" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />

      {/* Rota protegida */}
      <Route element={<RotaPrivada />}>
        <Route path="/arquivos" element={<Arquivos />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
