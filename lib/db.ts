import postgres from "postgres";

// Reusa a conexão entre hot reloads no dev.
const g = globalThis as unknown as { sql?: postgres.Sql };
export const sql = g.sql ?? postgres(process.env.DATABASE_URL!, { max: 5, prepare: false });
if (process.env.NODE_ENV !== "production") g.sql = sql;

export type Category = { id: number; name: string; color: string };
export type Task = {
  id: number;
  title: string;
  notes: string | null;
  category_id: number | null;
  priority: number | null;
  due_at: Date | null;
  remind_at: Date | null;
  done_at: Date | null;
  created_at: Date;
};
export type Attachment = { id: number; task_id: number; url: string; name: string; content_type: string; size: number };

export const TZ = "America/Sao_Paulo";
export const fmt = (d: Date) =>
  d.toLocaleString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
