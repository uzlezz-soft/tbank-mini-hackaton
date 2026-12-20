export const categoryLabels = { food: 'Корм', treatment: 'Лечение', other: 'Другое' }

export const formatRub = amount => `${amount < 0 ? '−' : ''}${Math.abs(amount).toLocaleString('ru-RU')} ₽`

export const formatDate = iso => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export const todayUtc = (now = new Date()) => now.toISOString().slice(0, 10)

export function barShares(amounts) {
  const max = Math.max(0, ...amounts)
  return amounts.map(amount => (max ? Math.round(amount / max * 100) : 0))
}
