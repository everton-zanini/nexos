"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function Login() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="wrap" style={{ paddingTop: "20vh" }}>
      <form action={action} className="card">
        <h1>Tarefas</h1>
        <input name="senha" type="password" className="input" placeholder="Senha" aria-label="Senha" autoComplete="current-password" required autoFocus />
        {error && <p role="alert" style={{ color: "var(--danger)" }}>{error}</p>}
        <button className="btn" disabled={pending}>{pending ? "Entrando…" : "Entrar"}</button>
      </form>
    </main>
  );
}
