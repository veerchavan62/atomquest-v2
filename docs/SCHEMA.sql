-- GoalQuest Portal — Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor for your project

-- ── Users (synced from Entra ID) ─────────────────────────────────────────────
create table if not exists users (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  role        text check(role in ('employee','manager','admin')) not null,
  dept        text,
  manager_id  uuid references users(id),
  azure_id    text unique,
  email       text unique,
  teams_id    text,
  avatar      text,
  created_at  timestamptz default now()
);

-- ── Goal Sheets ───────────────────────────────────────────────────────────────
create table if not exists goal_sheets (
  id           uuid primary key default gen_random_uuid(),
  employee_id  uuid references users(id) on delete cascade not null,
  cycle        text not null,
  status       text check(status in ('draft','submitted','approved','returned')) default 'draft',
  submitted_at date,
  approved_at  date,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ── Goals ─────────────────────────────────────────────────────────────────────
create table if not exists goals (
  id             uuid primary key default gen_random_uuid(),
  sheet_id       uuid references goal_sheets(id) on delete cascade not null,
  shared_kpi_id  uuid,  -- FK added after shared_kpis created
  thrust         text,
  title          text not null,
  description    text,
  uom            text check(uom in ('min','max','timeline','zero')) not null,
  target         numeric,
  weightage      int check(weightage >= 10) not null,
  gstatus        text default 'Not Started',
  q1_actual      numeric,  q2_actual numeric,  q3_actual numeric,  q4_actual numeric,
  q1_comment     text,     q2_comment text,    q3_comment text,    q4_comment text,
  created_at     timestamptz default now()
);

-- ── Shared / Pushed KPIs ──────────────────────────────────────────────────────
create table if not exists shared_kpis (
  id             uuid primary key default gen_random_uuid(),
  pushed_by      uuid references users(id) not null,
  primary_owner  uuid references users(id) not null,
  title          text not null,
  thrust         text,
  uom            text check(uom in ('min','max','timeline','zero')) not null,
  target         numeric not null,
  description    text,
  cycle          text not null,
  pushed_at      date default current_date,
  q1_actual      numeric,  q2_actual numeric,  q3_actual numeric,  q4_actual numeric,
  created_at     timestamptz default now()
);

-- Add FK from goals to shared_kpis
alter table goals add constraint goals_shared_kpi_fk
  foreign key (shared_kpi_id) references shared_kpis(id) on delete set null;

-- ── Shared KPI Recipients (M2M) ───────────────────────────────────────────────
create table if not exists shared_kpi_recipients (
  kpi_id     uuid references shared_kpis(id) on delete cascade,
  user_id    uuid references users(id) on delete cascade,
  weightage  int check(weightage >= 10) default 20,
  primary key (kpi_id, user_id)
);

-- ── Audit Log ─────────────────────────────────────────────────────────────────
create table if not exists audit_log (
  id         uuid primary key default gen_random_uuid(),
  ts         timestamptz default now(),
  user_id    uuid references users(id),
  action     text not null,
  entity_id  uuid,
  detail     text
);

-- ── Escalation Log ────────────────────────────────────────────────────────────
create table if not exists escalation_log (
  id            uuid primary key default gen_random_uuid(),
  ts            timestamptz default now(),
  rule_id       text not null,
  rule_name     text,
  target_uid    uuid references users(id),
  notified_uid  uuid references users(id),
  level         int default 1,
  status        text check(status in ('pending','resolved')) default 'pending',
  detail        text
);

-- ── Notifications ─────────────────────────────────────────────────────────────
create table if not exists notifications (
  id         uuid primary key default gen_random_uuid(),
  uid        uuid references users(id) on delete cascade not null,
  type       text check(type in ('email','teams','escalation','system')),
  title      text not null,
  body       text,
  read       boolean default false,
  link       text,
  deep_link  text,
  created_at timestamptz default now()
);

-- ── Row Level Security ────────────────────────────────────────────────────────
alter table goal_sheets       enable row level security;
alter table goals              enable row level security;
alter table shared_kpis        enable row level security;
alter table notifications      enable row level security;

-- Employees see own sheets
create policy "employees_own_sheets" on goal_sheets for select
  using (employee_id = auth.uid());

-- Managers see direct reports' sheets
create policy "managers_team_sheets" on goal_sheets for select
  using (exists (
    select 1 from users u where u.id = goal_sheets.employee_id and u.manager_id = auth.uid()
  ));

-- Admins see all
create policy "admins_all_sheets" on goal_sheets for select
  using (exists (select 1 from users where id = auth.uid() and role = 'admin'));

-- Notifications: users see own
create policy "own_notifications" on notifications for all
  using (uid = auth.uid());

-- ── Realtime ──────────────────────────────────────────────────────────────────
-- Enable realtime for shared_kpis (actual sync across recipients)
alter publication supabase_realtime add table shared_kpis;
alter publication supabase_realtime add table notifications;
alter publication supabase_realtime add table goal_sheets;

-- ── Indexes ───────────────────────────────────────────────────────────────────
create index idx_goal_sheets_employee on goal_sheets(employee_id, cycle);
create index idx_goals_sheet on goals(sheet_id);
create index idx_audit_ts on audit_log(ts desc);
create index idx_notifications_uid on notifications(uid, read);
create index idx_shared_kpi_cycle on shared_kpis(cycle);
