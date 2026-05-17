/**
 * GoalQuest Portal — Realtime Subscription Layer
 *
 * Critical for Shared KPI sync:
 * When primaryOwner saves a Q1 actual → all linked recipients' sheets
 * update in real time without a page reload.
 */

import DB from './db.stub.js'

/**
 * Subscribe to shared KPI actual updates.
 * Call once after app initialises.
 *
 * @param {Function} onUpdate - callback(updatedKpi) → update local STATE and re-render
 */
export function subscribeSharedKpis(onUpdate) {
  DB.subscribe('shared_kpis', (payload) => {
    // Supabase payload: { eventType, new, old }
    // Firebase payload: array of all docs
    // Appwrite payload: { events[], payload }
    const updated = payload?.new ?? payload
    if (updated) {
      console.log('[Realtime] shared_kpi updated:', updated.id)
      onUpdate(updated)
    }
  })
}

/**
 * Subscribe to goal sheet status changes.
 * Useful for: employee sees approval/return without refresh.
 */
export function subscribeGoalSheets(userId, onUpdate) {
  DB.subscribe('goal_sheets', (payload) => {
    const sheet = payload?.new ?? payload
    if (sheet?.employee_id === userId) {
      console.log('[Realtime] goal_sheet status changed:', sheet.status)
      onUpdate(sheet)
    }
  })
}

/**
 * Subscribe to notifications for current user.
 */
export function subscribeNotifications(userId, onNew) {
  DB.subscribe('notifications', (payload) => {
    const notif = payload?.new ?? payload
    if (notif?.uid === userId && !notif?.read) {
      console.log('[Realtime] new notification:', notif.title)
      onNew(notif)
    }
  })
}

/**
 * Example wiring inside index.html after login:
 *
 *   subscribeSharedKpis(updatedKpi => {
 *     const idx = STATE.sharedKpis.findIndex(k => k.id === updatedKpi.id)
 *     if (idx >= 0) STATE.sharedKpis[idx] = { ...STATE.sharedKpis[idx], ...updatedKpi }
 *     render()
 *   })
 *
 *   subscribeNotifications(STATE.user.id, notif => {
 *     STATE.notifications.unshift(notif)
 *     toast(`🔔 ${notif.title}`, 'info')
 *     renderTopbarBadge()
 *   })
 */
