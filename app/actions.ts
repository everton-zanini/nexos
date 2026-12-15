"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { sql } from "@/lib/db";
import { pushAll } from "@/lib/push";
import { COOKIE, checkPassword, makeToken, validToken } from "@/lib/auth";

// Actions podem ser chamadas de qualquer rota (inclusive /login, que o proxy libera): checar sempre.
async function auth() {
  if (!validToken((await cookies()).get(COOKIE)?.value)) throw new Error("Não autorizado");
}

const refresh = () => revalidatePath("/", "layout");
const str = (f: FormData, k: string) => (String(f.get(k) ?? "").trim() || null);
const date = (f: FormData, k: string) => {
  const v = str(f, k); // ISO gerado no navegador (já com fuso)
  return v && !isNaN(Date.parse(v)) ? new Date(v) : null;
};

export async function login(_: unknown, f: FormData) {
  if (!checkPassword(String(f.get("senha") ?? ""))) {
    await new Promise((r) => setTimeout(r, 1000)); // shortcut: freio simples contra força bruta; usar rate limit se o app ficar exposto a ataques
    return "Senha incorreta";
  }
  const t = makeToken();
  (await cookies()).set(COOKIE, t.value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: t.maxAge, path: "/" });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/login");
}

export async function addTask(f: FormData) {
  await auth();
  const title = str(f, "title");
  if (!title) return;
  const cat = Number(f.get("category_id")) || null;
  await sql`insert into tasks (title, category_id) values (${title.slice(0, 300)}, ${cat})`;
  refresh();
}

export async function toggleDone(id: number, done: boolean) {
  await auth();
  await sql`update tasks set done_at = ${done ? new Date() : null} where id = ${id}`;
  refresh();
}

export async function saveTask(id: number, f: FormData) {
  await auth();
  const title = str(f, "title");
  if (!title) return;
  const prio = Number(f.get("priority"));
  const remind = date(f, "remind_at");
  await sql`update tasks set
    title = ${title.slice(0, 300)},
    notes = ${str(f, "notes")},
    category_id = ${Number(f.get("category_id")) || null},
    priority = ${prio >= 1 && prio <= 3 ? prio : null},
    due_at = ${date(f, "due_at")},
    reminded_at = case when remind_at is distinct from ${remind} then null else reminded_at end,
    remind_at = ${remind}
    where id = ${id}`;
  refresh();
  redirect("/");
}

export async function deleteTask(id: number) {
  await auth();
  const files = await sql<{ url: string }[]>`select url from attachments where task_id = ${id}`;
  if (files.length) await del(files.map((x) => x.url));
  await sql`delete from tasks where id = ${id}`;
  refresh();
  redirect("/");
}

export async function deleteAttachment(id: number) {
  await auth();
  const [a] = await sql<{ url: string }[]>`delete from attachments where id = ${id} returning url`;
  if (a) await del(a.url);
  refresh();
}

export async function addCategory(f: FormData) {
  await auth();
  const name = str(f, "name");
  const color = /^#[0-9a-f]{6}$/i.test(String(f.get("color"))) ? String(f.get("color")) : "#64748b";
  if (name) await sql`insert into categories (name, color) values (${name.slice(0, 40)}, ${color}) on conflict (name) do nothing`;
  refresh();
}

export async function deleteCategory(id: number) {
  await auth();
  await sql`delete from categories where id = ${id}`;
  refresh();
}

export async function savePushSubscription(sub: PushSubscriptionJSON) {
  await auth();
  if (!sub.endpoint?.startsWith("https://")) return;
  await sql`insert into push_subscriptions (endpoint, sub) values (${sub.endpoint}, ${sql.json(sub as never)})
    on conflict (endpoint) do update set sub = excluded.sub`;
  return pushAll({ title: "Notificações ativas", body: "Você vai receber os lembretes aqui.", url: "/" });
}
