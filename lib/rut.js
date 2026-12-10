// Utilidades para RUT chileno. El código de descuento del cliente es su RUT.

export function normalizarRut(valor) {
  return String(valor ?? "").replace(/[^0-9kK]/g, "").toUpperCase().replace(/^0+/, "");
}

export function dvCorrecto(rutNormalizado) {
  if (!/^\d{1,9}[0-9K]$/.test(rutNormalizado)) return false;
  const cuerpo = rutNormalizado.slice(0, -1);
  const dv = rutNormalizado.slice(-1);
  let suma = 0, mult = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * mult;
    mult = mult === 7 ? 2 : mult + 1;
  }
  const r = 11 - (suma % 11);
  const esperado = r === 11 ? "0" : r === 10 ? "K" : String(r);
  return dv === esperado;
}

export function formatearRut(rutNormalizado) {
  if (!rutNormalizado || rutNormalizado.length < 2) return rutNormalizado || "";
  const cuerpo = rutNormalizado.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${cuerpo}-${rutNormalizado.slice(-1)}`;
}
