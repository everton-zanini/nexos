import { get } from "@vercel/blob";
import { sql } from "@/lib/db";

// Blobs são privados: só saem por aqui, atrás do login (proxy.ts).
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const [a] = await sql<{ url: string; name: string; content_type: string }[]>`
    select url, name, content_type from attachments where id = ${Number((await params).id)}`;
  if (!a) return new Response("Não encontrado", { status: 404 });
  const r = await get(a.url, { access: "private" });
  if (!r || r.statusCode !== 200) return new Response("Não encontrado", { status: 404 });
  // Só abre no navegador o que não executa script (evita HTML/SVG rodando na origem do app).
  const inline = /^(image\/(jpeg|png|webp|gif|heic)|application\/pdf)$/.test(a.content_type);
  return new Response(r.stream, {
    headers: {
      "content-type": inline ? a.content_type : "application/octet-stream",
      "content-disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(a.name)}`,
      "cache-control": "private, max-age=86400",
      "x-content-type-options": "nosniff",
    },
  });
}
