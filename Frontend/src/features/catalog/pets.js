export const ageRanges = [
  { id: 'baby', label: 'До года', max: 11 },
  { id: 'young', label: '1–3 года', min: 12, max: 47 },
  { id: 'adult', label: '4 года и старше', min: 48 },
]

export const noFilters = { species: '', sex: '', city: '', age: '', q: '' }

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
