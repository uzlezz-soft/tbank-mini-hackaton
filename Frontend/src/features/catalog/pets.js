export const speciesLabels = { cat: 'Кошка', dog: 'Собака', other: 'Другое' }

export const ageRanges = [
  { id: 'baby', label: 'До года', max: 11 },
  { id: 'young', label: '1–3 года', min: 12, max: 47 },
  { id: 'adult', label: '4 года и старше', min: 48 },
]

const petFields = ['name', 'species', 'ageMonths', 'description', 'photos', 'shelterId']

function plural(n, one, few, many) {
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

export function petsQuery({ species, city, age, q }) {
  const range = ageRanges.find(r => r.id === age)
  const params = new URLSearchParams()
  if (species) params.set('species', species)
  if (city) params.set('city', city)
  if (range?.min !== undefined) params.set('minAgeMonths', range.min)
  if (range?.max !== undefined) params.set('maxAgeMonths', range.max)
  if (q.trim()) params.set('q', q.trim())
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function toPetRequest(form) {
  return {
    name: form.name.trim(),
    species: form.species,
    ageMonths: Number(form.years || 0) * 12 + Number(form.months || 0),
    description: form.description.trim(),
    photos: form.photos.split('\n').map(line => line.trim()).filter(Boolean),
    shelterId: form.shelterId,
  }
}

export function fieldErrors(errors) {
  const result = {}
  for (const [key, messages] of Object.entries(errors)) {
    const root = key.split(/[[.]/)[0]
    const field = petFields.includes(root) ? root : 'form'
    result[field] = [result[field], ...messages].filter(Boolean).join(' ')
  }
  return result
}
