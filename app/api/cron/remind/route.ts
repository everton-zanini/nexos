import { sql } from "@/lib/db";
import { pushAll } from "@/lib/push";

// Chamado por um agendador externo (ex.: cron-job.org a cada 5 min): o cron do plano Hobby da Vercel só roda 1x/dia.
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return new Response("Não autorizado", { status: 401 });

  // Marca antes de enviar: se duas chamadas se sobrepõem, cada lembrete sai uma vez só.
  const due = await sql<{ id: number; title: string }[]>`
    update tasks set reminded_at = now()
    where remind_at <= now() and reminded_at is null and done_at is null
    returning id, title`;
  let sent = 0;
  for (const t of due) sent += await pushAll({ title: "Lembrete", body: t.title, url: `/t/${t.id}` });
  return Response.json({ tasks: due.length, sent });
}
