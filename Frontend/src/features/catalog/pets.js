import { sexLabels } from '../../shared/pets.js'

export const ageRanges = [
  { id: 'baby', label: 'До года', max: 11 },
  { id: 'young', label: '1–3 года', min: 12, max: 47 },
  { id: 'adult', label: '4 года и старше', min: 48 },
]

export const speciesPlural = { cat: 'Кошки', dog: 'Собаки', rabbit: 'Кролики', rodent: 'Грызуны', bird: 'Птицы', reptile: 'Рептилии', other: 'Другие' }

export const noFilters = { city: '', species: '', sex: '', age: '', liked: '', q: '' }

export function filtersFromQuery(search) {
  const params = new URLSearchParams(search)
  return Object.fromEntries(Object.keys(noFilters).map(key => [key, params.get(key) ?? '']))
}

export function filtersToQuery(filters) {
  const params = new URLSearchParams()
  for (const key of Object.keys(noFilters)) if (filters[key]) params.set(key, filters[key])
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function chips({ city, species, sex, age, liked }) {
  return [
    city && { key: 'city', label: city },
    species && { key: 'species', label: speciesPlural[species] },
    sex && { key: 'sex', label: sexLabels[sex] },
    age && { key: 'age', label: ageRanges.find(r => r.id === age)?.label },
    liked && { key: 'liked', label: 'Понравившиеся мне', liked: true },
  ].filter(chip => chip?.label)
}

export function petsQuery({ species, sex, city, age, q }) {
  const range = ageRanges.find(r => r.id === age)
  const params = new URLSearchParams()
  if (species) params.set('species', species)
  if (sex) params.set('sex', sex)
  if (city) params.set('city', city)
  if (range?.min !== undefined) params.set('minAgeMonths', range.min)
  if (range?.max !== undefined) params.set('maxAgeMonths', range.max)
  if (q.trim()) params.set('q', q.trim())
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function stepId(pets, currentId, delta) {
  const index = Math.max(0, pets.findIndex(p => p.id === currentId))
  return pets[(index + delta + pets.length) % pets.length].id
}

export function contactsRequest({ name, phone, telegram, email }) {
  const request = {
    name: name.trim() || null,
    phone: phone.trim() || null,
    telegram: telegram.trim() || null,
    email: email.trim() || null,
  }
  return request.phone || request.telegram || request.email ? request : null
}

export function swipeStep(dx, dy) {
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return 0
  return dx < 0 ? 1 : -1
}
