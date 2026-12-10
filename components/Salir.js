"use client";
export default function Salir() {
  return <button className="sec" onClick={async () => { await fetch("/api/logout", { method: "POST" }); window.location.reload(); }}>Salir</button>;
}
