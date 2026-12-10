import crypto from "node:crypto";
import { cookies, headers } from "next/headers";

// Cada rol tiene su propia cookie: entrar como tienda en el mismo navegador ya no cierra la sesión de admin.
const DURACION = { admin: 60 * 60 * 24 * 7, tienda: 60 * 60 * 24 * 30 }; // admin 7 días, tienda 30 días
const COOKIE = { admin: "ocv_admin", tienda: "ocv_tienda" };

const limpiar = (s) => String(s ?? "").trim();
const claveAdmin = () => limpiar(process.env.ADMIN_PASSWORD);
const claveTienda = () => limpiar(process.env.TIENDA_PASSWORD);

function secreto() {
  const s = limpiar(process.env.SESSION_SECRET) || `${claveAdmin()}|${claveTienda()}`;
  return `ocv|${s}`;
}
const firmar = (txt) => crypto.createHmac("sha256", secreto()).update(txt).digest("base64url");
const igual = (a, b) => {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

export function clavesConfiguradas() {
  return !!claveAdmin() && !!claveTienda();
}

/**
 * Revisa la clave. Devuelve { rol } si es correcta o { error } con un mensaje claro.
 * En /admin solo vale la clave de admin. En la página de tienda valen ambas.
 */
export function revisarClave(claveIngresada, rolPedido) {
  const clave = limpiar(claveIngresada);
  if (!clave) return { error: "Escribe la clave." };
  if (igual(clave, claveAdmin())) return { rol: "admin" };
  if (igual(clave, claveTienda())) {
    if (rolPedido === "tienda") return { rol: "tienda" };
    return { error: "Esa es la clave de Out Chile. Aquí va la clave de administración (ADMIN_PASSWORD)." };
  }
  return { error: "Clave incorrecta." };
}

export async function crearSesion(rol) {
  const exp = Math.floor(Date.now() / 1000) + DURACION[rol];
  const cuerpo = `${rol}.${exp}`;
  (await cookies()).set(COOKIE[rol], `${cuerpo}.${firmar(cuerpo)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DURACION[rol],
  });
}

export async function cerrarSesion(rol) {
  const c = await cookies();
  if (rol === "admin" || rol === "todo") c.delete(COOKIE.admin);
  if (rol === "tienda" || rol === "todo") c.delete(COOKIE.tienda);
  c.delete("ocv_sesion"); // cookie de la versión anterior
}

function validar(valor, rolEsperado) {
  if (!valor) return false;
  const partes = valor.split(".");
  if (partes.length !== 3) return false;
  const [rol, exp, firma] = partes;
  if (rol !== rolEsperado || Number(exp) < Date.now() / 1000) return false;
  return igual(firma, firmar(`${rol}.${exp}`));
}

/** Rol de la sesión actual: "admin", "tienda" o null. */
export async function rolActual() {
  if (!clavesConfiguradas()) return null;
  const c = await cookies();
  if (validar(c.get(COOKIE.admin)?.value, "admin")) return "admin";
  if (validar(c.get(COOKIE.tienda)?.value, "tienda")) return "tienda";
  return null;
}

export async function ipCliente() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
}
