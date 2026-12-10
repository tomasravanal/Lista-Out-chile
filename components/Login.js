"use client";
import { useState } from "react";

export default function Login({ rol, titulo, texto }) {
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setCargando(true); setError("");
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clave, rol }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) window.location.reload();
    else { setError(d.error || "No se pudo ingresar."); setCargando(false); }
  }

  return (
    <>
      <h1>{titulo}</h1>
      <p className="sub">{texto}</p>
      <form className="tarjeta" onSubmit={entrar}>
        <div className="fila">
          <input type="password" placeholder="Clave" value={clave} onChange={(e) => setClave(e.target.value)} autoFocus autoComplete="current-password" />
          <button disabled={cargando || !clave}>{cargando ? "Entrando…" : "Entrar"}</button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>
    </>
  );
}
