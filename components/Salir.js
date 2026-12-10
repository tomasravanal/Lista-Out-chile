"use client";
export default function Salir({ rol }) {
  async function salir() {
    await fetch("/api/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rol: rol || "todo" }) });
    window.location.reload();
  }
  return <button className="sec" onClick={salir}>Salir</button>;
}
