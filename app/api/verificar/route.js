import { NextResponse } from "next/server";
import { rolActual, ipCliente } from "@/lib/auth";
import { permitir } from "@/lib/store";
import { verificarCodigo } from "@/lib/verificar";

export async function POST(req) {
  const rol = await rolActual();
  if (!rol) return NextResponse.json({ error: "Sesión expirada. Vuelve a ingresar." }, { status: 401 });
  if (!(await permitir(`ver:${await ipCliente()}`, 60, 60))) {
    return NextResponse.json({ error: "Demasiadas consultas seguidas. Espera un minuto." }, { status: 429 });
  }
  const { codigo } = await req.json().catch(() => ({}));
  try {
    return NextResponse.json(await verificarCodigo(codigo, rol === "admin" ? "Admin" : "Out Chile"));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
