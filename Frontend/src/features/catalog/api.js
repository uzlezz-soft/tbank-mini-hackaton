import { petsQuery } from './pets.js'

async function getJson(url, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response.json()
}

export const fetchPets = (filters, signal) => getJson(`/api/pets${petsQuery(filters)}`, signal)

export const fetchShelters = signal => getJson('/api/shelters', signal)

export async function createPet(pet) {
  const token = localStorage.getItem('accessToken')
  const response = await fetch('/api/pets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(pet),
  })
  if (response.ok) return { ok: true }
  if (response.status === 400) {
    const problem = await response.json().catch(() => ({}))
    return { errors: problem.errors ?? {}, error: 'Проверьте поля формы.' }
  }
  if (response.status === 401) return { error: 'Войдите, чтобы добавить питомца.' }
  return { error: 'Не удалось сохранить питомца. Попробуйте ещё раз.' }
}
