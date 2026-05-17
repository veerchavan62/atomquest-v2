/**
 * GoalQuest Portal — Shared KPI Sync Module
 *
 * Handles the "push KPI → recipients" flow, weightage isolation,
 * and primary-owner actual propagation.
 */

import DB from '../backend/db.stub.js'

/**
 * Push a department KPI to a list of employees.
 *
 * @param {Object} kpiData   - { title, thrust, uom, target, desc, cycle }
 * @param {string} pushedBy  - manager/admin userId
 * @param {string} primaryOwner - userId who logs actuals
 * @param {string[]} recipients - array of employee userIds
 * @returns {Object} created SharedKPI record
 */
export async function pushKpi(kpiData, pushedBy, primaryOwner, recipients) {
  const kpi = {
    id: crypto.randomUUID(),
    sharedGoalId: crypto.randomUUID(),
    ...kpiData,
    pushedBy,
    primaryOwner,
    recipients,
    // Default weightage 20% per recipient — each adjusts independently
    weightages: Object.fromEntries(recipients.map(id => [id, 20])),
    acts: { Q1: null, Q2: null, Q3: null, Q4: null },
    comments: {},
    pushedAt: new Date().toISOString().slice(0, 10),
  }

  await DB.save('shared_kpis', kpi.id, kpi)

  // Also save per-recipient weightage rows
  for (const uid of recipients) {
    await DB.save('shared_kpi_recipients', `${kpi.id}_${uid}`, {
      kpi_id: kpi.id,
      user_id: uid,
      weightage: 20,
    })
  }

  return kpi
}

/**
 * Update a recipient's weightage for a shared KPI.
 * Only the recipient can change their own weightage.
 *
 * @param {string} kpiId
 * @param {string} userId
 * @param {number} newWeightage  - must be ≥ 10
 */
export async function updateRecipientWeightage(kpiId, userId, newWeightage) {
  if (newWeightage < 10) throw new Error('Minimum weightage is 10%')
  await DB.save('shared_kpi_recipients', `${kpiId}_${userId}`, {
    kpi_id: kpiId,
    user_id: userId,
    weightage: newWeightage,
  })
}

/**
 * Primary owner syncs actual for a quarter.
 * This single write propagates to all recipients via Realtime subscription.
 *
 * @param {string} kpiId
 * @param {'Q1'|'Q2'|'Q3'|'Q4'} quarter
 * @param {number|string} actual
 */
export async function syncActual(kpiId, quarter, actual) {
  // Map quarter to column name for DB
  const colMap = { Q1: 'q1_actual', Q2: 'q2_actual', Q3: 'q3_actual', Q4: 'q4_actual' }
  await DB.save('shared_kpis', kpiId, { [colMap[quarter]]: actual })
  // Realtime subscribers (other recipients) will receive the update automatically
}

/**
 * Check if a user is the primary owner of a shared KPI.
 */
export function isPrimaryOwner(kpi, userId) {
  return kpi.primaryOwner === userId
}

/**
 * Check if a user is a recipient of a shared KPI.
 */
export function isRecipient(kpi, userId) {
  return Array.isArray(kpi.recipients) && kpi.recipients.includes(userId)
}
