const sessionKey = 'session'
let refreshing = null

export const loadSession = () => JSON.parse(localStorage.getItem(sessionKey) ?? 'null')

export function saveSession(tokens) {
  if (tokens) localStorage.setItem(sessionKey, JSON.stringify(tokens))
  else localStorage.removeItem(sessionKey)
}

async function refresh(session) {
  const response = await fetch('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  })
  const next = response.ok ? await response.json() : null
  saveSession(next)
  return next
}

export async function authFetch(url, options = {}) {
  const send = session => fetch(url, {
    ...options,
    headers: { ...options.headers, ...(session && { Authorization: `Bearer ${session.accessToken}` }) },
  })
  const session = loadSession()
  const response = await send(session)
  if (response.status !== 401 || !session) return response

  const current = loadSession()
  if (current && current.accessToken !== session.accessToken) return send(current)
  refreshing ??= refresh(session).finally(() => { refreshing = null })
  const next = await refreshing
  return next ? send(next) : response
}

export async function getJson(url, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response.json()
}

export async function result(response) {
  const data = await response.json().catch(() => null)
  return { ok: response.ok, status: response.status, data, errors: response.status === 400 ? data?.errors ?? {} : {} }
}

export async function sendJson(url, method, body, auth = false) {
  const options = { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  return result(await (auth ? authFetch : fetch)(url, options))
}
