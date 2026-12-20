function matchingPets(pets, query, liked, onlyLiked) {
  const normalize = text => text.toLowerCase().replaceAll('ё', 'е')
  const words = normalize(query.trim()).split(/\s+/)
  return pets.filter(pet => {
    if (onlyLiked && !liked.has(pet.id)) return false
    const text = normalize(pet.name + ' ' + pet.breed)
    return words.every(word => text.includes(word))
  })
}

if (typeof module !== 'undefined') module.exports = matchingPets
