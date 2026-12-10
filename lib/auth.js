import crypto from "node:crypto";
import { cookies } from "next/headers";

const DURACION = { admin: 60 * 60 * 12, tienda: 60 * 60 * 24 * 30 }; // admin 12 h, tienda 30 días
const COOKIE = "ocv_sesion";

function secreto() {
  const s = process.env.SESSION_SECRET || `${process.env.ADMIN_PASSWORD || ""}|${process.env.TIENDA_PASSWORD || ""}`;
  return `ocv|${s}`;
}
const firmar = (txt) => crypto.createHmac("sha256", secreto()).update(txt).digest("base64url");
const igual = (a, b) => {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

export function clavesConfiguradas() {
  return !!process.env.ADMIN_PASSWORD && !!process.env.TIENDA_PASSWORD;
}

/** Devuelve el rol que corresponde a la clave, o null. */
export function rolDeClave(clave, rolPedido) {
  if (!clave) return null;
  const admin = process.env.ADMIN_PASSWORD, tienda = process.env.TIENDA_PASSWORD;
  if (admin && igual(clave, admin)) return "admin";
  if (rolPedido === "tienda" && tienda && igual(clave, tienda)) return "tienda";
  return null;
}

export async function crearSesion(rol) {
  const exp = Math.floor(Date.now() / 1000) + DURACION[rol];
  const cuerpo = `${rol}.${exp}`;
  (await cookies()).set(COOKIE, `${cuerpo}.${firmar(cuerpo)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DURACION[rol],
  });
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

/** Rol de la sesión actual: "admin", "tienda" o null. */
export async function rolActual() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v || !clavesConfiguradas()) return null;
  const partes = v.split(".");
  if (partes.length !== 3) return null;
  const [rol, exp, firma] = partes;
  if (!DURACION[rol] || Number(exp) < Date.now() / 1000) return null;
  if (!igual(firma, firmar(`${rol}.${exp}`))) return null;
  return rol;
}

export async function ipCliente() {
  const { headers } = await import("next/headers");
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
}
