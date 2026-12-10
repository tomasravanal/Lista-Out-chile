import { rolActual } from "@/lib/auth";
import { leerRegistro } from "@/lib/store";

const ESTADOS = { valido: "Válido", vencido: "Vencido", no_encontrado: "No encontrado", invalido: "Inválido" };
const celda = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function GET() {
  if ((await rolActual()) !== "admin") return new Response("No autorizado", { status: 401 });
  const filas = await leerRegistro(5000);
  const fmt = new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", dateStyle: "short", timeStyle: "medium" });
  const csv = ["Fecha y hora;RUT;Resultado;Nombre;Consultado por",
    ...filas.map((f) => [fmt.format(new Date(f.t)), f.rut, ESTADOS[f.estado] || f.estado, f.nombre, f.quien].map(celda).join(";"))].join("\r\n");
  return new Response("﻿" + csv, { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="registro-verificaciones.csv"`,
    "Cache-Control": "no-store",
  } });
}
