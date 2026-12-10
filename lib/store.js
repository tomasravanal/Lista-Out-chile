import { Redis } from "@upstash/redis";

const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const K = {
  alumnos: "ocv:alumnos",
  tmp: "ocv:alumnos:tmp",
  meta: "ocv:meta",
  ajustes: "ocv:ajustes",
  log: "ocv:registro",
};
const MAX_REGISTRO = 5000;

// Sin base de datos configurada (solo desarrollo local) se usa memoria.
const mem = globalThis.__ocvMem || (globalThis.__ocvMem = { alumnos: {}, meta: null, ajustes: null, log: [], rate: {} });
const redis = URL && TOKEN ? new Redis({ url: URL, token: TOKEN }) : null;

export function baseConfigurada() {
  return !!redis || process.env.NODE_ENV !== "production" || process.env.OCV_MEMORIA === "1";
}
function exigirBase() {
  if (!baseConfigurada()) throw new Error("Falta conectar la base de datos (Upstash Redis) en Vercel > Storage.");
}

export async function reemplazarLista(alumnos, meta) {
  exigirBase();
  if (!redis) { mem.alumnos = alumnos; mem.meta = meta; return; }
  const campos = Object.fromEntries(Object.entries(alumnos).map(([k, v]) => [k, JSON.stringify(v)]));
  const tx = redis.multi();
  tx.del(K.tmp);
  tx.hset(K.tmp, campos);
  tx.rename(K.tmp, K.alumnos);
  tx.set(K.meta, JSON.stringify(meta));
  await tx.exec();
}

export async function buscarAlumno(rut) {
  exigirBase();
  if (!redis) return mem.alumnos[rut] || null;
  const v = await redis.hget(K.alumnos, rut);
  if (!v) return null;
  return typeof v === "string" ? JSON.parse(v) : v;
}

const parse = (v) => (v == null ? null : typeof v === "string" ? JSON.parse(v) : v);

export async function leerMeta() {
  exigirBase();
  return redis ? parse(await redis.get(K.meta)) : mem.meta;
}

const AJUSTES_DEF = { respetarFecha: true };
export async function leerAjustes() {
  exigirBase();
  const a = redis ? parse(await redis.get(K.ajustes)) : mem.ajustes;
  return { ...AJUSTES_DEF, ...(a || {}) };
}
export async function guardarAjustes(a) {
  exigirBase();
  const nuevo = { ...(await leerAjustes()), ...a };
  if (redis) await redis.set(K.ajustes, JSON.stringify(nuevo)); else mem.ajustes = nuevo;
  return nuevo;
}

export async function registrar(entrada) {
  if (!redis) { mem.log.unshift(entrada); mem.log.length = Math.min(mem.log.length, MAX_REGISTRO); return; }
  await redis.multi().lpush(K.log, JSON.stringify(entrada)).ltrim(K.log, 0, MAX_REGISTRO - 1).exec();
}

export async function leerRegistro(cantidad = 200) {
  exigirBase();
  if (!redis) return mem.log.slice(0, cantidad);
  const filas = await redis.lrange(K.log, 0, cantidad - 1);
  return filas.map(parse);
}

/** Bloqueo por intentos fallidos de clave (solo cuentan los fallos). */
export async function contarFallo(clave, segundos) {
  const k = `ocv:fallos:${clave}`;
  if (!redis) { mem.rate[k] = (mem.rate[k] || 0) + 1; return; }
  await redis.multi().incr(k).expire(k, segundos).exec();
}
export async function bloqueado(clave, max) {
  const k = `ocv:fallos:${clave}`;
  const n = redis ? Number(await redis.get(k)) || 0 : mem.rate[k] || 0;
  return n >= max;
}

/** Límite simple de intentos por IP. Devuelve true si se permite. */
export async function permitir(clave, max, segundos) {
  const k = `ocv:rl:${clave}:${Math.floor(Date.now() / 1000 / segundos)}`;
  if (!redis) { mem.rate[k] = (mem.rate[k] || 0) + 1; return mem.rate[k] <= max; }
  const [n] = await redis.multi().incr(k).expire(k, segundos).exec();
  return n <= max;
}
