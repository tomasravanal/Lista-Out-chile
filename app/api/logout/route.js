import { NextResponse } from "next/server";
import { cerrarSesion } from "@/lib/auth";
export async function POST(req) {
  const { rol } = await req.json().catch(() => ({}));
  await cerrarSesion(rol === "admin" || rol === "tienda" ? rol : "todo");
  return NextResponse.json({ ok: true });
}
