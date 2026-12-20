import { authFetch, getJson, result, sendJson } from '../../shared/api.js'

export const fetchMine = () => authFetch('/api/pets/mine').then(result)

export const fetchPet = id => getJson(`/api/pets/${id}`)

export const savePet = (id, pet) => sendJson(id ? `/api/pets/${id}` : '/api/pets', id ? 'PUT' : 'POST', pet, true)

export const deletePet = id => authFetch(`/api/pets/${id}`, { method: 'DELETE' }).then(result)

export function uploadPhoto(file) {
  const body = new FormData()
  body.append('file', file)
  return authFetch('/api/photos', { method: 'POST', body }).then(result)
}
