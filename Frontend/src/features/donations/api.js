import { getJson, sendJson } from '../../shared/api.js'

export const fetchReport = signal => getJson('/api/report', signal)

export const donate = request => sendJson('/api/donations', 'POST', request)

export const recordExpense = request => sendJson('/api/expenses', 'POST', request, true)
