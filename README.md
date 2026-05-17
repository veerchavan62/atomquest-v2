# GoalQuest Portal v2

> **AtomQuest Hackathon 1.0** — Goal Setting & Tracking System with Shared KPIs, Analytics, Escalation, and Backend-Ready Architecture

## What's New in v2

| Feature | Section | Status |
|---------|---------|--------|
| Shared / Pushed KPI Goals | §5 (Bonus) | ✅ Full |
| Analytics: QoQ, Heatmap, Distribution, Mgr Effectiveness | §5.4 | ✅ Full |
| Escalation Engine (rule-based, log, simulate) | §5.3 | ✅ Full |
| Microsoft Teams + Adaptive Cards | §5.2 | ✅ Simulated |
| Microsoft Entra ID SSO | §5.1 | ✅ Simulated |
| Backend Abstraction Layer (Supabase / Firebase / Appwrite) | — | ✅ Stubs wired |
| Notification Panel + Deep Links | §5.2 | ✅ Full |

---

## Live Demo

Open `public/index.html` in any modern browser — **zero build step**.

```bash
# Clone and open
git clone https://github.com/<org>/goalquest-portal.git
open public/index.html          # macOS
start public/index.html         # Windows
xdg-open public/index.html      # Linux

# Or serve locally
npx serve public/
```

---

## Project Structure

```
goalquest-portal-v2/
├── public/
│   └── index.html              ← Complete SPA (HTML + CSS + JS, ~155 KB)
├── src/
│   ├── components/             ← Future: extracted UI components
│   ├── utils/                  ← Future: scoreEngine.js, validators.js
│   ├── data/                   ← Future: seedData.js, constants.js
│   ├── styles/                 ← Future: extracted CSS / design tokens
│   ├── shared-goals/           ← Future: sharedKpiSync.js
│   └── backend/
│       ├── db.stub.js          ← DB abstraction (Supabase / Firebase / Appwrite)
│       ├── auth.stub.js        ← Auth stubs (MS Entra ID OAuth)
│       └── realtime.stub.js    ← Realtime subscription stubs
├── docs/
│   ├── architecture.pdf        ← System architecture diagram
│   ├── tech-stack.pdf          ← Tech stack & backend selection guide
│   ├── PRD.md                  ← Product requirements
│   ├── BACKEND_SETUP.md        ← Step-by-step backend wiring guide
│   └── SCHEMA.sql              ← Supabase PostgreSQL schema
├── .github/
│   └── workflows/
│       └── deploy.yml          ← GitHub Pages auto-deploy
├── README.md
└── LICENSE
```

---

## Shared Goals — How It Works

```
Manager/Admin → Push KPI → Select Recipients → Set Title + Target (read-only)
                                ↓
              Each recipient sees KPI in "Shared Goals" tab
              They can ONLY adjust their own Weightage (min 10%)
                                ↓
              Primary Owner logs actual → Syncs to ALL linked sheets
              (via Supabase Realtime / Firebase onSnapshot / Appwrite subscribe)
```

### Data Model

```js
SharedKPI {
  id, sharedGoalId,
  title,          // read-only for recipients
  target,         // read-only for recipients
  uom, thrust, desc,
  pushedBy,       // manager/admin userId
  primaryOwner,   // logs actuals → syncs to all
  recipients[],   // list of employee userIds
  weightages{},   // { userId: weightage } — each sets own
  acts{},         // { Q1, Q2, Q3, Q4 } — synced from primaryOwner
  cycle
}
```

---

## Backend Integration (Choose One)

See `docs/BACKEND_SETUP.md` for full setup guide.

### Option A — Supabase (Recommended)

```js
// Replace DB.save() stubs in index.html
import { createClient } from '@supabase/supabase-js'
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Auth
await supabase.auth.signInWithOAuth({ provider: 'azure' })

// Write
await supabase.from('shared_kpis').upsert({ id, ...kpiData })

// Realtime sync
supabase.channel('shared_kpis')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'shared_kpis' },
    payload => syncKpiActuals(payload.new))
  .subscribe()
```

**Cost**: ₹0 on free tier (500 MB DB, 2 GB storage, 50K MAU auth)

### Option B — Firebase

```js
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore'

// Realtime sync
onSnapshot(doc(db, 'shared_kpis', kpiId), snap => syncKpiActuals(snap.data()))
```

### Option C — Appwrite

```js
import { Client, Databases, Account } from 'appwrite'

// Auth
account.createOAuth2Session('microsoft', successUrl, failureUrl)

// Realtime
client.subscribe(`databases.*.collections.shared_kpis.documents`, syncKpiActuals)
```

---

## Scoring Logic

| UoM | Formula | Cap |
|-----|---------|-----|
| `min` (higher better) | `(actual / target) × 100` | 150% |
| `max` (lower better) | `(target / actual) × 100` | 150% |
| `zero` (0 = success) | `actual === 0 ? 100 : 0` | — |
| `timeline` (date) | `actual ≤ target ? 100 : max(0, 100 − days_late)` | — |

---

## Escalation Rules

| Rule | Trigger | Chain |
|------|---------|-------|
| Goal Submission Overdue | Not submitted in N days | Employee → Manager → HR |
| Approval Overdue | Not approved in N days | Manager → Skip-level → HR |
| Check-in Missed | No check-in in active window | Employee → Manager → HR |

---

## Tech Stack

| Layer | Technology | Cost |
|-------|-----------|------|
| Frontend | Vanilla JS SPA, DM Sans, JetBrains Mono | ₹0 |
| Hosting | GitHub Pages / Netlify Free / Vercel Free | ₹0 |
| Database | Supabase (PostgreSQL + RLS + Realtime) | ₹0 free |
| Auth | Microsoft Entra ID (Azure AD OAuth) | ₹0 free |
| Teams | Azure Bot Service F0 | ₹0 dev |
| Email | SendGrid (100/day free) | ₹0 dev |
| **MVP Total** | | **≈ ₹0/mo** |
| At 1K users | Supabase Pro | ~₹3K/mo |

> No microservices. No Kubernetes. No complex infra. Single-repo. Serverless-first.

---

## Deployment

```yaml
# .github/workflows/deploy.yml
# Push to main → auto-deploy to GitHub Pages
```

Enable: Settings → Pages → Source: GitHub Actions

---

## Evaluation Criteria Coverage

| Criterion | Implementation |
|-----------|---------------|
| **1 End-to-end functionality** | Employee creates → Manager approves → Check-ins complete, all flows tested |
| **2 BRD adherence** | All Phase 1 & 2 requirements; validations (wt=100%, max 8, min 10%) enforced |
| **3 User friendliness** | Role-based UX, helpful toasts, empty states, inline editing, logical workflows |
| **4 Absence of bugs** | Immutable seed data, state cloning, edge-case guards throughout |
| **5 Good-to-have features** | §5.1 Entra SSO, §5.2 Teams+Email, §5.3 Escalation, §5.4 Analytics + Shared Goals |
| **6 Cost optimisation** | GitHub Pages + Supabase free = ₹0/mo MVP; serverless-first; no infra overhead |

---

## License

MIT — see [LICENSE](LICENSE)
