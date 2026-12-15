import { sendNotification, setVapidDetails, type PushSubscription } from "web-push";
import { sql } from "@/lib/db";

/** Envia para todos os aparelhos inscritos; remove inscrições que expiraram. Retorna quantos receberam. */
export async function pushAll(payload: { title: string; body: string; url: string }) {
  setVapidDetails(process.env.VAPID_SUBJECT!, process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  const subs = await sql<{ endpoint: string; sub: PushSubscription }[]>`select endpoint, sub from push_subscriptions`;
  let sent = 0;
  for (const s of subs)
    try {
      await sendNotification(s.sub, JSON.stringify(payload));
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sql`delete from push_subscriptions where endpoint = ${s.endpoint}`;
      else console.error("push falhou", code, e);
    }
  return sent;
}
