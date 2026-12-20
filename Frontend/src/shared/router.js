import { useEffect, useState } from 'react'

const routes = [
  [/^\/$/, 'match'],
  [/^\/pets\/([\w-]+)$/, 'match'],
  [/^\/search$/, 'search'],
  [/^\/my-pets$/, 'mine'],
  [/^\/my-pets\/new$/, 'editor'],
  [/^\/my-pets\/([\w-]+)\/edit$/, 'editor'],
  [/^\/responses$/, 'responses'],
  [/^\/report$/, 'report'],
  [/^\/account$/, 'account'],
  [/^\/admin$/, 'admin'],
]

export function parseRoute(pathname) {
  for (const [pattern, page] of routes) {
    const match = pathname.match(pattern)
    if (match) return { page, id: match[1] ?? null }
  }
  return { page: 'notFound', id: null }
}

const listeners = new Set()

const current = () => ({ pathname: location.pathname, search: location.search })

export function navigate(to, { replace = false } = {}) {
  if (to === location.pathname + location.search) return
  history[replace ? 'replaceState' : 'pushState'](null, '', to)
  if (!replace) scrollTo(0, 0)
  listeners.forEach(listener => listener())
}

export function useLocation() {
  const [place, setPlace] = useState(current)
  useEffect(() => {
    const update = () => setPlace(current())
    listeners.add(update)
    addEventListener('popstate', update)
    return () => {
      listeners.delete(update)
      removeEventListener('popstate', update)
    }
  }, [])
  return place
}
