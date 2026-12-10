import ExcelJS from "exceljs";
import { normalizarRut } from "./rut.js";
import { aFechaISO } from "./fechas.js";

const sinTildes = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// Columnas que buscamos en el Excel exportado (por nombre de encabezado).
const COLUMNAS = {
  rut: ["rut", "run", "rut alumno", "codigo", "código"],
  nombre: ["nombre", "nombre completo", "alumno"],
  hasta: ["activo hasta", "vence", "vencimiento", "fecha termino", "hasta"],
  plan: ["tipo de plan", "plan"],
};

function textoCelda(v) {
  if (v == null) return "";
  if (typeof v === "object") {
    if (v.richText) return v.richText.map((t) => t.text).join("");
    if (v.text) return String(v.text);
    if (v.result != null) return String(v.result);
  }
  return String(v);
}

/** Lee el Excel y devuelve { alumnos: {rut: {n, h, p}}, total, omitidas, columnas } */
export async function leerExcel(buffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const hoja = wb.worksheets.find((h) => h.actualRowCount > 0);
  if (!hoja) throw new Error("El archivo no tiene hojas con datos.");

  // Buscar la fila de encabezados (primeras 10 filas) que tenga una columna RUT
  let filaEnc = null, idx = {};
  for (let r = 1; r <= Math.min(10, hoja.rowCount); r++) {
    const fila = hoja.getRow(r);
    const enc = {};
    fila.eachCell((c, col) => { enc[col] = sinTildes(textoCelda(c.value)); });
    const buscar = (opciones) => {
      for (const op of opciones) for (const [col, t] of Object.entries(enc)) if (t === op) return Number(col);
      return null;
    };
    const rut = buscar(COLUMNAS.rut);
    if (rut) {
      filaEnc = r;
      idx = { rut, nombre: buscar(COLUMNAS.nombre), hasta: buscar(COLUMNAS.hasta), plan: buscar(COLUMNAS.plan) };
      break;
    }
  }
  if (!filaEnc) throw new Error('No encontré una columna llamada "RUT" en las primeras filas del Excel.');

  const alumnos = {};
  let omitidas = 0;
  for (let r = filaEnc + 1; r <= hoja.rowCount; r++) {
    const fila = hoja.getRow(r);
    const rut = normalizarRut(textoCelda(fila.getCell(idx.rut).value));
    if (rut.length < 2) { if (fila.actualCellCount > 0) omitidas++; continue; }
    const nuevo = {
      n: idx.nombre ? textoCelda(fila.getCell(idx.nombre).value).trim() : "",
      h: idx.hasta ? aFechaISO(fila.getCell(idx.hasta).value) : null,
      p: idx.plan ? textoCelda(fila.getCell(idx.plan).value).trim() : "",
    };
    // Si un RUT aparece dos veces, se queda con la fecha "activo hasta" más lejana
    const previo = alumnos[rut];
    if (!previo || (nuevo.h && (!previo.h || nuevo.h > previo.h))) alumnos[rut] = nuevo;
  }
  const total = Object.keys(alumnos).length;
  if (total === 0) throw new Error("El Excel no tiene alumnos con RUT.");
  return { alumnos, total, omitidas, columnas: { nombre: !!idx.nombre, hasta: !!idx.hasta, plan: !!idx.plan } };
}
