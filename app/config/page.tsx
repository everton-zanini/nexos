import Link from "next/link";
import { connection } from "next/server";
import { sql, type Category } from "@/lib/db";
import { addCategory, deleteCategory, logout } from "@/app/actions";
import PushToggle from "@/components/PushToggle";
import Confirm from "@/components/Confirm";

export default async function Config() {
  await connection(); // lê o banco a cada acesso (sem isso vira página estática no build)
  const cats = await sql<Category[]>`select * from categories order by name`;
  return (
    <main className="wrap" style={{ display: "grid", gap: 16 }}>
      <header className="top">
        <Link href="/" className="btn ghost">← Voltar</Link>
        <h1>Configurações</h1>
      </header>

      <section className="card">
        <h2 style={{ fontSize: "1rem" }}>Lembretes</h2>
        <PushToggle />
      </section>

      <section className="card">
        <h2 style={{ fontSize: "1rem" }}>Categorias</h2>
        <ul className="list" style={{ marginTop: 0 }}>
          {cats.map((c) => (
            <li key={c.id} className="item">
              <span style={{ flex: 1 }}><span className="dot" style={{ background: c.color }} />{c.name}</span>
              <form action={deleteCategory.bind(null, c.id)}>
                <Confirm msg={`Apagar a categoria "${c.name}"? As tarefas dela ficam sem categoria.`} className="btn ghost" label={`Apagar ${c.name}`}>🗑</Confirm>
              </form>
            </li>
          ))}
        </ul>
        <form action={addCategory} className="row" style={{ flexWrap: "nowrap" }}>
          <input name="color" type="color" defaultValue="#f59e0b" aria-label="Cor" style={{ width: 48, height: 48, border: 0, background: "none" }} />
          <input name="name" className="input" placeholder="Nova categoria" aria-label="Nova categoria" required maxLength={40} />
          <button className="btn">Criar</button>
        </form>
      </section>

      <form action={logout}>
        <button className="btn ghost">Sair</button>
      </form>
    </main>
  );
}
