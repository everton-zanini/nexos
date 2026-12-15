import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";

// Vercel limita o corpo da requisição a 4,5 MB; fotos são reduzidas no navegador antes de enviar.
const MAX = 4 * 1024 * 1024;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const [task] = await sql`select id from tasks where id = ${id}`;
  if (!task) return Response.json({ error: "Tarefa não encontrada" }, { status: 404 });

  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "Arquivo ausente" }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Arquivo maior que 4 MB" }, { status: 413 });

  const name = file.name.replace(/[^\w.\- ]+/g, "_").slice(-100) || "arquivo";
  const blob = await put(`tarefas/${id}/${name}`, file, { access: "private", addRandomSuffix: true, contentType: file.type || undefined });
  const [row] = await sql`insert into attachments (task_id, url, name, content_type, size)
    values (${id}, ${blob.url}, ${file.name.slice(0, 200)}, ${blob.contentType}, ${file.size}) returning id`;
  revalidatePath("/", "layout");
  return Response.json({ id: row.id });
}
