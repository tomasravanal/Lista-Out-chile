"use client";
import { useEffect, useState } from "react";
import Verificador from "./Verificador";

const ESTADOS = { valido: "Válido", vencido: "Vencido", no_encontrado: "No encontrado", invalido: "Inválido" };
const fechaHora = (iso) => iso ? new Date(iso).toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "medium", timeStyle: "short" }) : "";

export default function Admin() {
  const [estado, setEstado] = useState(null);
  const [error, setError] = useState("");
  const [archivo, setArchivo] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [aviso, setAviso] = useState("");

  async function cargar() {
    const r = await fetch("/api/admin/estado", { cache: "no-store" });
    if (r.status === 401) { window.location.reload(); return; }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) setError(d.error || "No se pudo cargar el estado."); else { setEstado(d); setError(""); }
  }
  useEffect(() => { cargar(); }, []);

  async function subir(e) {
    e.preventDefault();
    if (!archivo) return;
    setSubiendo(true); setAviso(""); setError("");
    const fd = new FormData(); fd.append("archivo", archivo);
    const r = await fetch("/api/admin/subir", { method: "POST", body: fd });
    const d = await r.json().catch(() => ({}));
    setSubiendo(false);
    if (!r.ok) { setError(d.error || "No se pudo subir el archivo."); return; }
    setAviso(`Listo. La lista ahora tiene ${d.meta.total} alumnos activos${d.meta.omitidas ? ` (${d.meta.omitidas} filas sin RUT se omitieron)` : ""}. Out Chile ya ve la lista nueva.`);
    setArchivo(null); e.target.reset();
    cargar();
  }

  async function cambiarFecha(valor) {
    const r = await fetch("/api/admin/ajustes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ respetarFecha: valor }) });
    if (r.ok) cargar();
  }

  const m = estado?.meta;
  return (
    <>
      {error && <p className="error tarjeta">{error}</p>}

      <section className="tarjeta">
        <h2>Lista actual</h2>
        {!estado ? <p className="sub">Cargando…</p> : m ? (
          <dl className="datos">
            <dt>Alumnos activos</dt><dd>{m.total}</dd>
            <dt>Actualizada</dt><dd>{fechaHora(m.subido)}</dd>
            <dt>Archivo</dt><dd>{m.archivo}</dd>
          </dl>
        ) : <p className="sub">Todavía no hay lista. Sube el primer Excel abajo.</p>}
      </section>

      <form className="tarjeta" onSubmit={subir}>
        <h2>Subir lista del mes</h2>
        <p className="sub">Sube el Excel de alumnos activos exportado de tu plataforma. Reemplaza la lista anterior completa. Debe tener una columna <b>RUT</b>; también se usan <b>Nombre</b> y <b>Activo hasta</b> si existen.</p>
        <div className="subida">
          <input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(e) => setArchivo(e.target.files?.[0] || null)} />
        </div>
        <div className="fila" style={{ marginTop: 12 }}>
          <button disabled={!archivo || subiendo}>{subiendo ? "Subiendo…" : "Subir y reemplazar lista"}</button>
        </div>
        {aviso && <p className="ok">{aviso}</p>}
      </form>

      {estado && (
        <section className="tarjeta">
          <h2>Ajustes</h2>
          <label className="check">
            <input type="checkbox" checked={estado.ajustes.respetarFecha} onChange={(e) => cambiarFecha(e.target.checked)} />
            <span>Rechazar alumnos cuya fecha <b>Activo hasta</b> ya pasó, aunque estén en la lista.<br />
              <small className="sub">Si lo desactivas, vale todo el que aparezca en el último Excel subido.</small></span>
          </label>
        </section>
      )}

      <section className="tarjeta">
        <h2>Probar un código</h2>
        <Verificador />
      </section>

      <section className="tarjeta">
        <div className="cabecera">
          <h2>Registro de verificaciones</h2>
          <a href="/api/admin/registro"><button className="sec" type="button">Descargar registro (Excel/CSV)</button></a>
        </div>
        {estado?.registro?.length ? (
          <div className="tabla-scroll">
            <table>
              <thead><tr><th>Fecha</th><th>RUT</th><th>Resultado</th><th>Nombre</th><th>Quién</th></tr></thead>
              <tbody>
                {estado.registro.map((f, i) => (
                  <tr key={i}><td>{fechaHora(f.t)}</td><td>{f.rut}</td><td><span className={`chip c-${f.estado}`}>{ESTADOS[f.estado] || f.estado}</span></td><td>{f.nombre}</td><td>{f.quien}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="sub">Aún no hay verificaciones.</p>}
        <p className="sub" style={{ marginTop: 8 }}>Se muestran las últimas 200. La descarga incluye hasta 5.000.</p>
      </section>
    </>
  );
}
