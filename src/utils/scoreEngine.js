/**
 * GoalQuest Portal — Score Engine
 * Extracted from index.html for testability and reuse.
 */

/**
 * Compute achievement score for a goal.
 *
 * @param {'min'|'max'|'timeline'|'zero'} uom
 * @param {number|string} target
 * @param {number|string} actual
 * @returns {string|null}  Score as string with 1 decimal, or null if no actual
 */
export function computeScore(uom, target, actual) {
  if (actual === null || actual === undefined || actual === '') return null
  const a = parseFloat(actual)
  const t = parseFloat(target)

  switch (uom) {
    case 'min':
      // Higher actual = better (e.g. revenue, output)
      return Math.min((a / t) * 100, 150).toFixed(1)

    case 'max':
      // Lower actual = better (e.g. TAT, cost, defects)
      return a === 0 ? '100.0' : Math.min((t / a) * 100, 150).toFixed(1)

    case 'zero':
      // Zero occurrences = perfect score (e.g. safety incidents)
      return a === 0 ? '100.0' : '0.0'

    case 'timeline': {
      // Completed on or before target date = 100%
      // Each day late deducts 1 point, floored at 0
      const actualDate  = new Date(actual)
      const targetDate  = new Date(target)
      if (actualDate <= targetDate) return '100.0'
      const daysLate = Math.ceil((actualDate - targetDate) / 86_400_000)
      return Math.max(0, 100 - daysLate).toFixed(1)
    }

    default:
      return null
  }
}

/**
 * Return CSS class for score colouring.
 * ≥100% → green, ≥80% → amber, <80% → red, null → muted
 */
export function scoreClass(score) {
  if (score === null || score === undefined) return 'score-na'
  const s = parseFloat(score)
  if (s >= 100) return 'score-good'
  if (s >= 80)  return 'score-ok'
  return 'score-bad'
}

/**
 * Validate a goal sheet before submission.
 * Returns { valid: boolean, errors: string[] }
 */
export function validateSheet(goals) {
  const errors = []
  if (!goals || goals.length === 0) errors.push('Add at least one goal.')
  if (goals.length > 8) errors.push('Maximum 8 goals allowed per sheet.')

  const totalWeight = goals.reduce((sum, g) => sum + (g.weightage || 0), 0)
  if (totalWeight !== 100) errors.push(`Total weightage must equal 100% (currently ${totalWeight}%).`)

  goals.forEach((g, i) => {
    if (!g.title?.trim()) errors.push(`Goal ${i + 1}: Title is required.`)
    if (!g.target && g.target !== 0) errors.push(`Goal ${i + 1}: Target is required.`)
    if ((g.weightage || 0) < 10) errors.push(`Goal ${i + 1}: Minimum weightage is 10%.`)
  })

  return { valid: errors.length === 0, errors }
}

/**
 * Compute weighted overall score for a sheet across a quarter.
 */
export function sheetScore(goals, quarter = 'Q1') {
  const scored = goals.filter(g => g.acts?.[quarter] !== null && g.acts?.[quarter] !== undefined)
  if (!scored.length) return null
  const weighted = scored.reduce((sum, g) => {
    const s = computeScore(g.uom, g.target, g.acts[quarter])
    return sum + (s !== null ? parseFloat(s) * (g.weightage / 100) : 0)
  }, 0)
  const totalW = scored.reduce((sum, g) => sum + g.weightage, 0)
  return totalW ? ((weighted / totalW) * 100).toFixed(1) : null
}
