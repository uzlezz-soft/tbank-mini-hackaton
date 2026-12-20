import { authFetch, loadSession, result, saveSession, sendJson } from '../../shared/api.js'

export async function fetchMe() {
  if (!loadSession()) return null
  const response = await authFetch('/api/auth/me')
  if (response.ok) return response.json()
  if (response.status === 401) saveSession(null)
  return null
}

export async function signIn(path, request) {
  const outcome = await sendJson(`/api/auth/${path}`, 'POST', request)
  if (outcome.ok) saveSession(outcome.data)
  return outcome
}

export async function signOut() {
  await authFetch('/api/auth/logout', { method: 'POST' }).then(result, () => null)
  saveSession(null)
}

export const updateMe = profile => sendJson('/api/auth/me', 'PUT', profile, true)

export const changePassword = request => sendJson('/api/auth/password', 'POST', request, true)
