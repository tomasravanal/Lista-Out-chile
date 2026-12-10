import { NextResponse } from "next/server";
import { rolActual } from "@/lib/auth";
import { leerMeta, leerRegistro, leerAjustes } from "@/lib/store";

export async function GET() {
  if ((await rolActual()) !== "admin") return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    const [meta, registro, ajustes] = await Promise.all([leerMeta(), leerRegistro(200), leerAjustes()]);
    return NextResponse.json({ meta, registro, ajustes });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
