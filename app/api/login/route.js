import { NextResponse } from "next/server";
import { rolDeClave, crearSesion, clavesConfiguradas, ipCliente } from "@/lib/auth";
import { permitir } from "@/lib/store";

export async function POST(req) {
  if (!clavesConfiguradas()) return NextResponse.json({ error: "Faltan las claves ADMIN_PASSWORD y TIENDA_PASSWORD en Vercel." }, { status: 500 });
  const { clave, rol } = await req.json().catch(() => ({}));
  if (!(await permitir(`login:${await ipCliente()}`, 10, 300))) {
    return NextResponse.json({ error: "Demasiados intentos. Espera unos minutos." }, { status: 429 });
  }
  const r = rolDeClave(String(clave || ""), rol === "admin" ? "admin" : "tienda");
  if (!r) {
    await new Promise((ok) => setTimeout(ok, 600));
    return NextResponse.json({ error: "Clave incorrecta." }, { status: 401 });
  }
  await crearSesion(r);
  return NextResponse.json({ ok: true, rol: r });
}
