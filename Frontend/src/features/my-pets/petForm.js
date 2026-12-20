export const petFields = ['name', 'species', 'sex', 'breed', 'ageMonths', 'weightKg', 'description', 'traits', 'care', 'photos', 'shelterId']

export const emptyPet = {
  name: '', species: 'cat', sex: 'male', breed: '', years: '', months: '', weightKg: '',
  shelterId: '', traits: '', care: '', description: '', photos: [],
}

export function toPetForm(pet) {
  return {
    name: pet.name,
    species: pet.species,
    sex: pet.sex ?? 'male',
    breed: pet.breed ?? '',
    years: String(Math.floor(pet.ageMonths / 12)),
    months: String(pet.ageMonths % 12),
    weightKg: pet.weightKg == null ? '' : String(pet.weightKg),
    shelterId: pet.shelter.id,
    traits: (pet.traits ?? []).join(', '),
    care: (pet.care ?? []).join(', '),
    description: pet.description,
    photos: pet.photos,
  }
}

const splitList = text => text.split(',').map(item => item.trim()).filter(Boolean)

export function toPetRequest(form) {
  return {
    name: form.name.trim(),
    species: form.species,
    sex: form.sex,
    breed: form.breed.trim() || null,
    ageMonths: Number(form.years || 0) * 12 + Number(form.months || 0),
    weightKg: form.weightKg === '' ? null : Number(form.weightKg),
    description: form.description.trim(),
    traits: splitList(form.traits),
    care: splitList(form.care),
    photos: form.photos,
    shelterId: form.shelterId || null,
  }
}
