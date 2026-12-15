"use client";
import { useState } from "react";

// shortcut: fuso fixo -03:00 (igual ao fmt em lib/db.ts); trocar se usar fora do horário de Brasília.
// Não depende do fuso do runtime: o SSR na Vercel (UTC) e o celular geram o mesmo valor.
const OFFSET = "-03:00";
export const isoToLocal = (iso: string) => new Date(Date.parse(iso) - 3 * 3600e3).toISOString().slice(0, 16);
export const localToIso = (local: string) => (local ? new Date(`${local}:00${OFFSET}`).toISOString() : "");

export default function LocalDateTime({ name, value, label }: { name: string; value: string | null; label: string }) {
  const [local, setLocal] = useState(value ? isoToLocal(value) : "");
  return (
    <label className="field">
      <span>{label}</span>
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <input type="datetime-local" className="input" value={local} onChange={(e) => setLocal(e.target.value)} />
        {local && <button type="button" className="btn ghost" aria-label={`Limpar ${label}`} onClick={() => setLocal("")}>✕</button>}
      </div>
      <input type="hidden" name={name} value={localToIso(local)} />
    </label>
  );
}
