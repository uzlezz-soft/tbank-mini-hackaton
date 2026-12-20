function hasContact(values) {
  return values.some(value => value.trim() !== '')
}

function responsesFor(responses, ownedPets, petId = null) {
  return responses.filter(response =>
    (petId === null || response.petId === petId) &&
    ownedPets.some(pet => pet.id === response.petId)
  )
}

function totals(raised, expenses) {
  const spent = expenses.reduce((sum, item) => sum + item.amount, 0)
  return { raised, spent, balance: raised - spent }
}

if (typeof module !== 'undefined') module.exports = { hasContact, totals, responsesFor }
