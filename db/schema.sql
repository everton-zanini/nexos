create table if not exists categories (
  id serial primary key,
  name text not null unique,
  color text not null default '#64748b'
);

insert into categories (name, color) values
  ('Casa', '#16a34a'), ('Igreja', '#7c3aed'), ('Pessoal', '#2563eb')
on conflict (name) do nothing;

create table if not exists tasks (
  id serial primary key,
  title text not null,
  notes text,
  category_id int references categories(id) on delete set null,
  priority smallint check (priority between 1 and 3), -- 1 baixa, 2 média, 3 alta
  due_at timestamptz,
  remind_at timestamptz,
  reminded_at timestamptz,
  done_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists attachments (
  id serial primary key,
  task_id int not null references tasks(id) on delete cascade,
  pathname text not null,
  name text not null,
  content_type text not null,
  size int not null,
  created_at timestamptz not null default now()
);

create table if not exists push_subscriptions (
  endpoint text primary key,
  sub jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists tasks_remind_idx on tasks (remind_at) where reminded_at is null and done_at is null;
