# Backend Setup Guide — GoalQuest Portal

This guide shows how to wire each backend option into the GoalQuest SPA.
The portal ships with **DB stubs** already in place — replace them to go production.

---

## Option A: Supabase (Recommended)

### 1. Create Project
1. Go to [supabase.com](https://supabase.com) → New project
2. Region: Asia South (Mumbai) for lowest latency from India
3. Note: `Project URL` and `anon key`

### 2. Run Schema
```sql
-- Copy from docs/SCHEMA.sql and run in Supabase SQL editor

create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text check(role in ('employee','manager','admin')),
  dept text,
  manager_id uuid references users(id),
  azure_id text unique,
  email text unique,
  created_at timestamptz default now()
);

create table goal_sheets (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references users(id) on delete cascade,
  cycle text not null,
  status text check(status in ('draft','submitted','approved','returned')),
  submitted_at date,
  approved_at date,
  updated_at timestamptz default now()
);

create table goals (
  id uuid primary key default gen_random_uuid(),
  sheet_id uuid references goal_sheets(id) on delete cascade,
  thrust text, title text, description text,
  uom text check(uom in ('min','max','timeline','zero')),
  target numeric, weightage int check(weightage >= 10),
  gstatus text,
  q1_actual numeric, q2_actual numeric, q3_actual numeric, q4_actual numeric,
  q1_comment text, q2_comment text, q3_comment text, q4_comment text,
  shared_kpi_id uuid references shared_kpis(id)
);

create table shared_kpis (
  id uuid primary key default gen_random_uuid(),
  pushed_by uuid references users(id),
  primary_owner uuid references users(id),
  title text not null,
  thrust text,
  uom text,
  target numeric,
  description text,
  cycle text,
  pushed_at date default current_date,
  q1_actual numeric, q2_actual numeric, q3_actual numeric, q4_actual numeric
);

create table shared_kpi_recipients (
  kpi_id uuid references shared_kpis(id),
  user_id uuid references users(id),
  weightage int check(weightage >= 10),
  primary key (kpi_id, user_id)
);

create table audit_log (
  id uuid primary key default gen_random_uuid(),
  ts timestamptz default now(),
  user_id uuid references users(id),
  action text,
  entity_id uuid,
  detail text
);

create table escalation_log (
  id uuid primary key default gen_random_uuid(),
  ts timestamptz default now(),
  rule_id text,
  rule_name text,
  target_uid uuid references users(id),
  notified_uid uuid references users(id),
  level int,
  status text check(status in ('pending','resolved')),
  detail text
);

-- Row Level Security
alter table goal_sheets enable row level security;
alter table goals enable row level security;

create policy "Users see own sheets" on goal_sheets
  for select using (employee_id = auth.uid());
create policy "Managers see team sheets" on goal_sheets
  for select using (
    exists (select 1 from users where id = employee_id and manager_id = auth.uid())
  );
create policy "Admins see all" on goal_sheets
  for select using (
    exists (select 1 from users where id = auth.uid() and role = 'admin')
  );
```

### 3. Enable Entra ID Auth
1. Supabase Dashboard → Authentication → Providers → Azure
2. Enter Azure App `Client ID` and `Client Secret`
3. Add redirect URL: `https://<your-domain>/auth/callback`

### 4. Wire into index.html
Replace the `DB` object stubs at top of `<script>`:
```js
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
const supabase = createClient('YOUR_URL', 'YOUR_ANON_KEY')

const DB = {
  async save(table, id, data) {
    await supabase.from(table).upsert({ id, ...data })
  },
  async load(table) {
    const { data } = await supabase.from(table).select('*')
    return data
  },
  async subscribe(table, callback) {
    supabase.channel(table)
      .on('postgres_changes', { event: '*', schema: 'public', table }, callback)
      .subscribe()
  }
}
```

---

## Option B: Firebase

### 1. Setup
1. [console.firebase.google.com](https://console.firebase.google.com) → New project
2. Enable Firestore Database (production mode)
3. Enable Authentication → Microsoft provider

### 2. Wire
```js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.x.x/firebase-app.js'
import { getFirestore, doc, setDoc, collection, getDocs, onSnapshot }
  from 'https://www.gstatic.com/firebasejs/10.x.x/firebase-firestore.js'

const app = initializeApp({ apiKey, authDomain, projectId })
const db = getFirestore(app)

const DB = {
  async save(table, id, data) {
    await setDoc(doc(db, table, id), data)
  },
  async load(table) {
    const snap = await getDocs(collection(db, table))
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  },
  async subscribe(table, callback) {
    onSnapshot(collection(db, table), snap =>
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
  }
}
```

---

## Option C: Appwrite

### 1. Setup
```bash
docker run -d --name appwrite \
  -p 80:80 -p 443:443 \
  appwrite/appwrite
```
Or use [cloud.appwrite.io](https://cloud.appwrite.io) free tier.

### 2. Wire
```js
import { Client, Databases, Account } from 'https://cdn.jsdelivr.net/npm/appwrite/+esm'

const client = new Client()
  .setEndpoint('https://cloud.appwrite.io/v1')
  .setProject('YOUR_PROJECT_ID')

const databases = new Databases(client)
const DB_ID = 'goalquest'

const DB = {
  async save(table, id, data) {
    await databases.updateDocument(DB_ID, table, id, data)
  },
  async load(table) {
    const r = await databases.listDocuments(DB_ID, table)
    return r.documents
  },
  async subscribe(table, callback) {
    client.subscribe(
      `databases.${DB_ID}.collections.${table}.documents`,
      callback
    )
  }
}
```

---

## Microsoft Teams Bot

1. Register bot at [dev.botframework.com](https://dev.botframework.com)
2. Install `@microsoft/teams-ai` (Node.js) or use Logic Apps (no-code)
3. Replace `sendTeamsNotif()` calls with actual Bot Framework SDK calls:

```js
async function sendTeamsNotif(toUid, title, body, link) {
  const user = await lookupTeamsUser(toUid) // from Entra ID Graph API
  await bot.sendProactiveMessage(user.teamsId, {
    type: 'message',
    attachments: [{
      contentType: 'application/vnd.microsoft.card.adaptive',
      content: buildAdaptiveCard(title, body, link)
    }]
  })
}
```

---

## Email (SendGrid)

```js
// Serverless function (Supabase Edge Function / Cloudflare Worker)
import sgMail from '@sendgrid/mail'
sgMail.setApiKey(process.env.SENDGRID_API_KEY)

export async function sendEmail(to, subject, html) {
  await sgMail.send({ to, from: 'goalquest@atomquest.com', subject, html })
}
```

Trigger from Supabase Database Webhooks → POST to edge function on row changes.
