import { rolActual } from "@/lib/auth";
import Login from "@/components/Login";
import Admin from "@/components/Admin";
import Salir from "@/components/Salir";

export const dynamic = "force-dynamic";

export default async function PaginaAdmin() {
  const rol = await rolActual();
  if (rol !== "admin") return <Login rol="admin" titulo="Administración" texto="Ingresa la clave de administración." />;
  return (
    <>
      <div className="cabecera">
        <div><h1>Administración</h1><p className="sub">Convenio de descuento Out Chile</p></div>
        <Salir rol="admin" />
      </div>
      <Admin />
    </>
  );
}
