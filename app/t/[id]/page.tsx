import Link from "next/link";
import { notFound } from "next/navigation";
import { sql, type Attachment, type Category, type Task } from "@/lib/db";
import { saveTask, deleteTask, deleteAttachment } from "@/app/actions";
import LocalDateTime from "@/components/LocalDateTime";
import Uploader from "@/components/Uploader";
import Confirm from "@/components/Confirm";

export default async function TaskPage({ params }: PageProps<"/t/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [[t], cats, files] = await Promise.all([
    sql<Task[]>`select * from tasks where id = ${id}`,
    sql<Category[]>`select * from categories order by name`,
    sql<Attachment[]>`select * from attachments where task_id = ${id} order by id`,
  ]);
  if (!t) notFound();

  return (
    <main className="wrap">
      <header className="top">
        <Link href="/" className="btn ghost">← Voltar</Link>
      </header>

      <form action={saveTask.bind(null, id)} className="form">
        <label className="field">
          <span>Tarefa</span>
          <input name="title" className="input" defaultValue={t.title} required maxLength={300} />
        </label>

        <fieldset className="field" style={{ border: 0, padding: 0 }}>
          <span>Categoria</span>
          <div className="chips" style={{ flexWrap: "wrap" }}>
            <label className="chip"><input type="radio" name="category_id" value="" defaultChecked={!t.category_id} />Nenhuma</label>
            {cats.map((c) => (
              <label key={c.id} className="chip">
                <input type="radio" name="category_id" value={c.id} defaultChecked={t.category_id === c.id} />
                <span className="dot" style={{ background: c.color }} />{c.name}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field" style={{ border: 0, padding: 0 }}>
          <span>Prioridade</span>
          <div className="chips">
            {[["", "Nenhuma"], ["1", "Baixa"], ["2", "Média"], ["3", "Alta"]].map(([v, l]) => (
              <label key={v} className="chip">
                <input type="radio" name="priority" value={v} defaultChecked={String(t.priority ?? "") === v} />{l}
              </label>
            ))}
          </div>
        </fieldset>

        <LocalDateTime name="due_at" label="Prazo" value={t.due_at?.toISOString() ?? null} />
        <LocalDateTime name="remind_at" label="Lembrete (notificação)" value={t.remind_at?.toISOString() ?? null} />

        <label className="field">
          <span>Detalhes</span>
          <textarea name="notes" rows={5} defaultValue={t.notes ?? ""} placeholder="Anotações, endereço, materiais…" />
        </label>

        <button className="btn">Salvar</button>
      </form>

      <section className="card" style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: "1rem" }}>Fotos e anexos</h2>
        <Uploader taskId={id} />
        {files.length > 0 && (
          <div className="files">
            {files.map((a) => (
              <div key={a.id} className="file">
                <a href={`/api/files/${a.id}`} target="_blank" rel="noopener">
                  {/* eslint-disable-next-line @next/next/no-img-element -- arquivo privado servido pela própria API */}
                  {a.content_type.startsWith("image/") ? <img src={`/api/files/${a.id}`} alt={a.name} loading="lazy" /> : <>📄<br />{a.name}</>}
                </a>
                <form action={deleteAttachment.bind(null, a.id)}>
                  <Confirm msg={`Apagar "${a.name}"?`} className="x" label={`Apagar ${a.name}`}>✕</Confirm>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>

      <form action={deleteTask.bind(null, id)} style={{ marginTop: 24 }}>
        <Confirm msg="Apagar esta tarefa e seus anexos?" className="btn danger">Apagar tarefa</Confirm>
      </form>
    </main>
  );
}
