# Tarefas

App de tarefas pessoal (PWA, foco em celular): cadastro rápido só com o título, depois classificação (categoria, prioridade, prazo, lembrete, detalhes), fotos e anexos opcionais.

Stack: Next.js 16 · Postgres (`postgres`) · Vercel Blob (privado) · Web Push.

## Rodar local

```powershell
docker compose up -d      # Postgres :5432 + emulador do Vercel Blob :4545
npm install
npm run dev               # http://localhost:3000
```

`.env.local` já vem com valores de dev (senha: `APP_PASSWORD`). O `db/schema.sql` roda sozinho na primeira subida do container. Para zerar: `docker compose down -v`.

## Deploy na Vercel

1. Suba a pasta para um repositório no GitHub e importe o projeto na Vercel.
2. **Storage → Create Database → Neon (Postgres)** e conecte ao projeto (cria `DATABASE_URL`).
   Rode `db/schema.sql` uma vez no SQL Editor do Neon.
3. **Storage → Create → Blob**, com acesso **Private** (não dá para mudar depois; o app grava tudo como privado), e conecte ao projeto.
4. Em **Settings → Environment Variables**, adicione (veja `.env.example`):
   - `APP_PASSWORD` – sua senha de acesso (forte).
   - `AUTH_SECRET`, `CRON_SECRET` – textos aleatórios longos e diferentes dos de dev.
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` – gere com `npx web-push generate-vapid-keys`.
   - `VAPID_SUBJECT` – `mailto:seu-email`.
   - **Não** crie `VERCEL_BLOB_API_URL` em produção (é só do emulador local).
5. Deploy.

### Lembretes (push)

O cron da Vercel no plano Hobby roda só 1x por dia, então os lembretes são disparados por um agendador externo gratuito:

- Em [cron-job.org](https://cron-job.org), crie um job a cada 10–15 min chamando
  `GET https://SEU-APP.vercel.app/api/cron/remind` com o header
  `Authorization: Bearer <CRON_SECRET>`.
  Intervalos curtos (5 min) mantêm o Neon sempre acordado e podem estourar a cota grátis; o lembrete chega com atraso de até um intervalo.
  Alternativa: plano Pro da Vercel + cron em `vercel.json`.
- No celular: abra o app → ⚙️ → **Ativar lembretes neste aparelho**.
  - **iPhone**: primeiro *Compartilhar → Adicionar à Tela de Início*, abra pelo ícone e só então ative (iOS 16.4+).

## Instalar no celular

- Android (Chrome): menu ⋮ → *Instalar app*.
- iPhone (Safari): Compartilhar → *Adicionar à Tela de Início*.

## Limites conhecidos

- Arquivos até 4 MB (limite de requisição da Vercel). Fotos são reduzidas para 1600px no celular antes do envio.
- Precisa de internet (sem modo offline).
- Fuso de exibição fixo em `America/Sao_Paulo` (`lib/db.ts`).
