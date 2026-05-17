/**
 * GoalQuest Portal — Seed Data & Constants
 * Extracted from index.html for clarity and testability.
 */

export const CYCLE = '2025–26'

export const THRUST_AREAS = [
  'Revenue Growth',
  'Customer Success',
  'Operational Excellence',
  'People Development',
  'Innovation',
  'Compliance & Risk',
]

export const UOM_OPTIONS = [
  { value: 'min',      label: '↑ Numeric (Higher is better)', eg: 'Sales, Output'     },
  { value: 'max',      label: '↓ Numeric (Lower is better)',  eg: 'TAT, Cost'         },
  { value: 'timeline', label: '📅 Timeline (Date-based)',      eg: 'Project Deadline'  },
  { value: 'zero',     label: '◉ Zero-based (0 = Success)',    eg: 'Safety Incidents'  },
]

export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4']

export const GOAL_STATUSES = ['Not Started', 'On Track', 'At Risk', 'Completed']

export const SHEET_STATUSES = {
  DRAFT:     'draft',
  SUBMITTED: 'submitted',
  APPROVED:  'approved',
  RETURNED:  'returned',
}

export const ROLES = {
  EMPLOYEE: 'employee',
  MANAGER:  'manager',
  ADMIN:    'admin',
}

/**
 * Escalation rules configuration.
 * In production, store in DB and allow admin to configure N (days).
 */
export const ESCALATION_RULES = [
  {
    id: 'esc1',
    name: 'Goal Submission Overdue',
    trigger: 'not_submitted',
    days: 7,
    active: true,
    desc: 'Employee has not submitted goals within N days of cycle open',
    chain: ['Employee (Day 0)', 'Manager (Day 7)', 'HR Admin (Day 14)'],
  },
  {
    id: 'esc2',
    name: 'Approval Overdue',
    trigger: 'not_approved',
    days: 5,
    active: true,
    desc: 'Manager has not approved goals within N days of submission',
    chain: ['Manager (Day 0)', 'Skip-Level (Day 5)', 'HR Admin (Day 10)'],
  },
  {
    id: 'esc3',
    name: 'Check-in Missed',
    trigger: 'no_checkin',
    days: 14,
    active: false,
    desc: 'Quarterly check-in not completed within the active window',
    chain: ['Employee (Day 0)', 'Manager (Day 14)', 'HR Admin (Day 21)'],
  },
]

export const SEED_USERS = [
  { id: 'u1', name: 'Priya Sharma', role: 'employee', dept: 'Engineering', managerId: 'u4', avatar: 'PS', email: 'priya.sharma@atomquest.com' },
  { id: 'u2', name: 'Rohit Kumar',  role: 'employee', dept: 'Engineering', managerId: 'u4', avatar: 'RK', email: 'rohit.kumar@atomquest.com'  },
  { id: 'u3', name: 'Anita Singh',  role: 'employee', dept: 'Sales',       managerId: 'u5', avatar: 'AS', email: 'anita.singh@atomquest.com'  },
  { id: 'u4', name: 'Vikram Nair',  role: 'manager',  dept: 'Engineering', managerId: 'u6', avatar: 'VN', email: 'vikram.nair@atomquest.com'  },
  { id: 'u5', name: 'Deepa Menon',  role: 'manager',  dept: 'Sales',       managerId: 'u6', avatar: 'DM', email: 'deepa.menon@atomquest.com'  },
  { id: 'u6', name: 'HR Admin',     role: 'admin',    dept: 'HR',          managerId: null, avatar: 'HA', email: 'hr.admin@atomquest.com'     },
]
