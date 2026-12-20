import { getJson, sendJson } from '../../shared/api.js'
import { petsQuery } from './pets.js'

export const fetchPets = (filters, signal) => getJson(`/api/pets${petsQuery(filters)}`, signal)

export const adopt = (petId, request) => sendJson(`/api/pets/${petId}/adoption-requests`, 'POST', request)
