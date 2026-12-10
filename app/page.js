import { rolActual } from "@/lib/auth";
import Login from "@/components/Login";
import Verificador from "@/components/Verificador";
import Salir from "@/components/Salir";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const rol = await rolActual();
  if (!rol) return <Login rol="tienda" titulo="Verificador de alumnos" texto="Convenio de descuento Out Chile. Ingresa la clave de la tienda." />;
  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Verificador de alumnos</h1>
          <p className="sub">Escribe el RUT que te entrega el cliente para confirmar si tiene el descuento del convenio.</p>
        </div>
        <Salir rol={rol} />
      </div>
      <Verificador />
    </>
  );
}
