import { NextResponse } from "next/server";
import { revisarClave, crearSesion, clavesConfiguradas, ipCliente } from "@/lib/auth";
import { contarFallo, bloqueado } from "@/lib/store";

export async function POST(req) {
  if (!clavesConfiguradas()) {
    return NextResponse.json({ error: "Faltan las variables ADMIN_PASSWORD y TIENDA_PASSWORD en Vercel (o falta hacer Redeploy después de agregarlas)." }, { status: 500 });
  }
  const { clave, rol } = await req.json().catch(() => ({}));
  const ip = await ipCliente();
  if (await bloqueado(`login:${ip}`, 10)) {
    return NextResponse.json({ error: "Demasiados intentos fallidos. Espera 5 minutos y vuelve a intentar." }, { status: 429 });
  }
  const r = revisarClave(clave, rol === "admin" ? "admin" : "tienda");
  if (!r.rol) {
    await contarFallo(`login:${ip}`, 300);
    await new Promise((ok) => setTimeout(ok, 500));
    return NextResponse.json({ error: r.error }, { status: 401 });
  }
  await crearSesion(r.rol);
  return NextResponse.json({ ok: true, rol: r.rol });
}
