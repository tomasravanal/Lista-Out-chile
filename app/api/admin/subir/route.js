import { NextResponse } from "next/server";
import { rolActual } from "@/lib/auth";
import { leerExcel } from "@/lib/excel";
import { reemplazarLista } from "@/lib/store";

export async function POST(req) {
  if ((await rolActual()) !== "admin") return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const form = await req.formData();
  const archivo = form.get("archivo");
  if (!archivo || typeof archivo === "string") return NextResponse.json({ error: "Selecciona un archivo Excel (.xlsx)." }, { status: 400 });
  if (!/\.xlsx$/i.test(archivo.name)) return NextResponse.json({ error: "El archivo debe ser .xlsx (Excel)." }, { status: 400 });
  try {
    const { alumnos, total, omitidas, columnas } = await leerExcel(Buffer.from(await archivo.arrayBuffer()));
    const meta = { archivo: archivo.name, subido: new Date().toISOString(), total, omitidas, columnas };
    await reemplazarLista(alumnos, meta);
    return NextResponse.json({ ok: true, meta });
  } catch (e) {
    return NextResponse.json({ error: e.message || "No se pudo leer el Excel." }, { status: 400 });
  }
}
