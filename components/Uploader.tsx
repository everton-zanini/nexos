"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const MAX = 4 * 1024 * 1024;

// Reduz foto para no máx. 1600px em JPEG: fotos de celular passam de 4,5 MB (limite da Vercel).
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file; // formato que o navegador não decodifica (ex.: HEIC no Android): envia o original
  }
}

export default function Uploader({ taskId }: { taskId: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const camera = useRef<HTMLInputElement>(null);
  const files = useRef<HTMLInputElement>(null);

  async function send(list: FileList | null) {
    if (!list?.length) return;
    try {
      for (const [i, original] of [...list].entries()) {
        setBusy(`Enviando ${i + 1}/${list.length}…`);
        const f = await shrink(original);
        if (f.size > MAX) { alert(`"${f.name}" passa de 4 MB e não foi enviado.`); continue; }
        const body = new FormData();
        body.append("file", f);
        const r = await fetch(`/api/tasks/${taskId}/files`, { method: "POST", body });
        if (!r.ok) alert(`Falha ao enviar "${f.name}": ${(await r.json().catch(() => ({}))).error ?? r.status}`);
      }
    } finally {
      setBusy("");
      router.refresh();
    }
  }

  return (
    <div className="row">
      {/* capture abre direto a câmera; o outro input deixa escolher galeria/arquivos */}
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { send(e.target.files); e.target.value = ""; }} />
      <input ref={files} type="file" multiple hidden onChange={(e) => { send(e.target.files); e.target.value = ""; }} />
      <button type="button" className="btn" disabled={!!busy} onClick={() => camera.current?.click()}>📷 Tirar foto</button>
      <button type="button" className="btn ghost" disabled={!!busy} onClick={() => files.current?.click()}>📎 Anexar</button>
      {busy && <span className="muted" role="status">{busy}</span>}
    </div>
  );
}
