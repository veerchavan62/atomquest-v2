# GoalQuest Portal — Product Requirements Document (v2)

## 1. Overview
GoalQuest is a browser-based Goal Setting & Tracking System for annual performance cycles.
Built as a zero-build-step SPA with role-based access and backend-ready architecture.

## 2. Roles
| Role | Capabilities |
|------|-------------|
| Employee | Create goals (max 8, total weight = 100%), submit, log Q1–Q4 actuals, view shared KPIs |
| Manager (L1) | Approve / return sheets, inline edit targets, check-in comments, push KPI goals |
| Admin / HR | Org overview, unlock sheets, escalation rules, analytics, integrations, audit trail |

## 3. Goal Constraints
- Max 8 goals per sheet per cycle
- Total weightage must equal exactly 100%
- Minimum 10% weightage per goal
- Status: `draft → submitted → approved` (with `returned` path)
- Admin can unlock `approved → draft`

## 4. Units of Measurement
| UoM | Scoring | Example |
|-----|---------|---------|
| min (higher better) | min((A/T)×100, 150%) | Revenue |
| max (lower better) | min((T/A)×100, 150%) | TAT, Cost |
| zero (zero = success) | A=0 → 100%, else 0% | Incidents |
| timeline (date) | A≤T → 100%, else max(0, 100-days_late) | Deadline |

## 5. Shared / Pushed KPI Goals (Bonus 5.x)
- Manager or Admin pushes a KPI to multiple employees
- Title and Target are **read-only** for recipients
- Each recipient independently sets their **own weightage** (min 10%)
- **Primary owner** logs actuals → syncs to all linked sheets via Realtime
- Visible in Employee "Shared Goals" tab; in Manager "Push KPI" tab; in Admin "Shared Goals" overview

## 6. Good-to-Have Features (Section 5)

### 5.1 Microsoft Entra ID
- SSO simulated on login screen (MS button)
- Org hierarchy sync stub (Graph API calls documented)
- AD Group → Role mapping documented in auth.stub.js

### 5.2 Email & Teams
- Automated email notifications for: submission, approval, return, unlock, escalation
- Teams adaptive card notifications for managers on team submission
- Deep links to relevant tab from Teams notifications
- Toggle per event type in Integrations settings

### 5.3 Escalation Module
- 3 configurable rules: submission overdue, approval overdue, check-in missed
- Per-rule N-day trigger threshold (toggle on/off)
- Escalation chain: Employee → Manager → Skip-level/HR
- Escalation log visible to Admin, with "Mark Resolved" action
- "Simulate Trigger" button for demo purposes

### 5.4 Analytics Module
- **Overview**: submission rate, approval rate, Q1 check-in rate, avg score
- **QoQ Trends**: bar chart per dept comparing current vs prior cycle
- **Heatmap**: Employee × Quarter completion matrix; Thrust × Quarter matrix
- **Distribution**: goals by thrust area, by UoM type, by weightage bracket
- **Manager Effectiveness**: approval rate, check-in rate, comment coverage per L1

## 7. Backend Architecture
- **Demo**: in-memory JS state (zero setup)
- **Production**: Supabase (recommended) / Firebase / Appwrite
- DB abstraction in `src/backend/db.stub.js` — swap stubs to go live
- Realtime subscriptions in `src/backend/realtime.stub.js`
- Full schema in `docs/SCHEMA.sql`
- Step-by-step wiring in `docs/BACKEND_SETUP.md`

## 8. Non-Functional Requirements
- Zero build step — single HTML file opens in any browser
- No framework dependency
- Deployable to GitHub Pages / Netlify / Vercel Free (₹0/mo)
- Supabase free tier sufficient for MVP (<500 users)
