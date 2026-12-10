"use client";
import { useRef, useState } from "react";

const TITULOS = { valido: "✓ Descuento válido", vencido: "⚠ Plan vencido", no_encontrado: "✗ No es alumno activo", invalido: "✗ RUT inválido" };
const fecha = (iso) => (iso ? iso.slice(0, 10).split("-").reverse().join("-") : "");
const fechaHora = (iso) => iso ? new Date(iso).toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "long", timeStyle: "short" }) : "";

export default function Verificador() {
  const [codigo, setCodigo] = useState("");
  const [res, setRes] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const input = useRef(null);

  async function verificar(e) {
    e.preventDefault();
    setCargando(true); setError(""); setRes(null);
    const r = await fetch("/api/verificar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ codigo }) });
    const d = await r.json().catch(() => ({}));
    setCargando(false);
    if (r.status === 401) { window.location.reload(); return; }
    if (!r.ok) { setError(d.error || "Error al verificar."); return; }
    setRes(d);
    setCodigo("");
    input.current?.focus();
  }

  return (
    <>
      <form className="tarjeta" onSubmit={verificar}>
        <h2>Código de descuento del cliente (RUT)</h2>
        <div className="fila">
          <input ref={input} type="text" inputMode="text" placeholder="Ej: 12.345.678-9" value={codigo}
            onChange={(e) => setCodigo(e.target.value)} autoFocus autoComplete="off" />
          <button disabled={cargando || !codigo.trim()}>{cargando ? "Verificando…" : "Verificar"}</button>
        </div>
        {error && <p className="error">{error}</p>}
        {res && (
          <div className={`resultado r-${res.estado}`} role="status">
            <p className="grande">{TITULOS[res.estado]}</p>
            <p>{res.mensaje}</p>
            <div className="det">
              <p>RUT: <b>{res.rut}</b></p>
              {res.nombre && <p>Nombre: <b>{res.nombre}</b></p>}
              {res.activoHasta && <p>Activo hasta: <b>{fecha(res.activoHasta)}</b></p>}
            </div>
          </div>
        )}
      </form>
      {res?.listaActualizada && <p className="sub">Lista actualizada el {fechaHora(res.listaActualizada)}.</p>}
    </>
  );
}
