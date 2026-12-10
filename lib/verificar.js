import { normalizarRut, dvCorrecto, formatearRut } from "./rut.js";
import { hoyChile } from "./fechas.js";
import { buscarAlumno, leerAjustes, leerMeta, registrar } from "./store.js";

/** Lógica central: verifica un código (RUT) y deja registro. */
export async function verificarCodigo(codigo, quien) {
  const rut = normalizarRut(codigo);
  const hoy = hoyChile();
  let res;
  if (rut.length < 2) {
    res = { estado: "invalido", mensaje: "Escribe el RUT del cliente." };
  } else {
    const alumno = await buscarAlumno(rut);
    if (!alumno) {
      res = dvCorrecto(rut)
        ? { estado: "no_encontrado", mensaje: "Este RUT no está en la lista de alumnos activos." }
        : { estado: "no_encontrado", mensaje: "No encontrado. Revisa el RUT: el dígito verificador no calza." };
    } else {
      const { respetarFecha } = await leerAjustes();
      const vencido = respetarFecha && alumno.h && alumno.h < hoy;
      res = {
        estado: vencido ? "vencido" : "valido",
        mensaje: vencido ? "El plan de este alumno ya venció." : "Alumno activo. Descuento válido.",
        nombre: alumno.n, activoHasta: alumno.h,
      };
    }
  }
  const meta = await leerMeta();
  res.rut = formatearRut(rut);
  res.listaActualizada = meta?.subido || null;
  if (rut.length >= 2) {
    await registrar({ t: new Date().toISOString(), rut: res.rut, estado: res.estado, nombre: res.nombre || "", quien });
  }
  return res;
}
