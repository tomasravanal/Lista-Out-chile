import { NextResponse } from "next/server";
import { rolActual } from "@/lib/auth";
import { guardarAjustes } from "@/lib/store";

export async function POST(req) {
  if ((await rolActual()) !== "admin") return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  return NextResponse.json({ ajustes: await guardarAjustes({ respetarFecha: !!body.respetarFecha }) });
}
