import Link from "next/link";
import { sql, fmt, type Category, type Task } from "@/lib/db";
import { addTask } from "./actions";
import DoneCheck from "@/components/DoneCheck";

type Row = Task & { files: number; late: boolean };
const PRIO = ["", "baixa", "média", "⚠ alta"];

export default async function Home({ searchParams }: PageProps<"/">) {
  const f = String((await searchParams).f ?? "todas"); // todas | entrada | feitas | <id da categoria>
  const cat = Number(f) || null;

  const [cats, tasks, [{ n: inbox }]] = await Promise.all([
    sql<Category[]>`select * from categories order by name`,
    sql<Row[]>`
      select t.*, t.due_at < now() as late, (select count(*)::int from attachments a where a.task_id = t.id) as files
      from tasks t
      where ${f === "feitas" ? sql`done_at is not null` : sql`done_at is null`}
        ${f === "entrada" ? sql`and category_id is null` : sql``}
        ${cat ? sql`and category_id = ${cat}` : sql``}
      order by ${f === "feitas" ? sql`done_at desc` : sql`priority desc nulls last, due_at asc nulls last, created_at desc`}
      limit 300`,
    sql<{ n: number }[]>`select count(*)::int as n from tasks where done_at is null and category_id is null`,
  ]);
  const byId = new Map(cats.map((c) => [c.id, c]));

  const chip = (key: string, label: React.ReactNode) => (
    <Link key={key} href={key === "todas" ? "/" : `/?f=${key}`} className="chip" aria-current={f === key ? "page" : undefined}>
      {label}
    </Link>
  );

  return (
    <main className="wrap">
      <header className="top">
        <h1>Tarefas</h1>
        <Link href="/config" className="btn ghost" aria-label="Configurações">⚙️</Link>
      </header>

      <nav className="chips" aria-label="Filtros">
        {chip("todas", "Todas")}
        {chip("entrada", `A classificar${inbox ? ` (${inbox})` : ""}`)}
        {cats.map((c) => chip(String(c.id), <><span className="dot" style={{ background: c.color }} />{c.name}</>))}
        {chip("feitas", "Feitas")}
      </nav>

      {tasks.length === 0 ? (
        <p className="empty">{f === "feitas" ? "Nada concluído ainda." : "Nenhuma tarefa aqui. 🎉"}</p>
      ) : (
        <ul className="list">
          {tasks.map((t) => {
            const c = t.category_id ? byId.get(t.category_id) : null;
            return (
              <li key={t.id} className={`item${t.done_at ? " done" : ""}`}>
                <DoneCheck id={t.id} done={!!t.done_at} title={t.title} />
                <Link href={`/t/${t.id}`}>
                  <span className="t">{t.title}</span>
                  <span className="meta">
                    {c ? <span><span className="dot" style={{ background: c.color }} />{c.name}</span> : <span>sem categoria</span>}
                    {t.priority ? <span>{PRIO[t.priority]}</span> : null}
                    {t.due_at && <span className={!t.done_at && t.late ? "late" : ""}>📅 {fmt(t.due_at)}</span>}
                    {t.remind_at && !t.done_at && <span>🔔 {fmt(t.remind_at)}</span>}
                    {t.files > 0 && <span>📎 {t.files}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="add">
        {/* Cadastro rápido: só o título. Classificação e detalhes depois, na tela da tarefa. */}
        <form action={addTask}>
          {cat && <input type="hidden" name="category_id" value={cat} />}
          <input name="title" className="input" placeholder="Nova tarefa…" aria-label="Nova tarefa" autoComplete="off" required maxLength={300} enterKeyHint="send" />
          <button className="btn" aria-label="Adicionar">＋</button>
        </form>
      </div>
    </main>
  );
}
