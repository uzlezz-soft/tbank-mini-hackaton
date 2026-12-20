export const speciesLabels = { cat: 'Кошка', dog: 'Собака', rabbit: 'Кролик', rodent: 'Грызун', bird: 'Птица', reptile: 'Рептилия', other: 'Другое' }

export const sexLabels = { male: 'Мальчик', female: 'Девочка' }

export function plural(n, one, few, many) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export function formatAge(ageMonths) {
  if (ageMonths < 1) return 'меньше месяца'
  const years = Math.floor(ageMonths / 12)
  const months = ageMonths % 12
  const parts = []
  if (years) parts.push(`${years} ${plural(years, 'год', 'года', 'лет')}`)
  if (months) parts.push(`${months} ${plural(months, 'месяц', 'месяца', 'месяцев')}`)
  return parts.join(' ')
}
