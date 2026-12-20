import { useEffect, useState } from 'react'
import { fetchPets, fetchShelters } from './api.js'
import { ageRanges, formatAge, speciesLabels } from './pets.js'
import PetForm from './PetForm.jsx'
import './catalog.css'

const noFilters = { species: '', city: '', age: '', q: '' }

function PetCard({ pet }) {
  return (
    <li className="pet-card">
      <img src={pet.photos[0]} alt={pet.name} loading="lazy" />
      <div className="pet-card-body">
        <h2>{pet.name}</h2>
        <p className="pet-meta">{speciesLabels[pet.species]} · {formatAge(pet.ageMonths)}</p>
        <p className="pet-description">{pet.description}</p>
        <p className="pet-shelter">{pet.shelter.name}, {pet.shelter.city}</p>
        {pet.adoptionRequestsCount > 0 && <p className="pet-interest">Хотят забрать: {pet.adoptionRequestsCount}</p>}
      </div>
    </li>
  )
}

export default function Catalog() {
  const [filters, setFilters] = useState(noFilters)
  const [pets, setPets] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [shelters, setShelters] = useState([])
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetchShelters(controller.signal).then(setShelters).catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setFailed(false)
    fetchPets(filters, controller.signal)
      .then(setPets)
      .catch(error => { if (error.name !== 'AbortError') setFailed(true) })
    return () => controller.abort()
  }, [filters, reloads])

  const cities = [...new Set(shelters.map(s => s.city))].sort()
  const filtered = Object.values(filters).some(value => value.trim())
  const filter = name => ({
    value: filters[name],
    onChange: event => setFilters(current => ({ ...current, [name]: event.target.value })),
  })

  function created() {
    setAdding(false)
    setReloads(n => n + 1)
  }

  return (
    <main className="catalog">
      <header className="catalog-header">
        <div>
          <small>ДАЙ ЛАПУ</small>
          <h1>Ищут дом</h1>
        </div>
        {!adding && <button onClick={() => setAdding(true)}>Добавить питомца</button>}
      </header>

      {adding && <PetForm shelters={shelters} onCreated={created} onCancel={() => setAdding(false)} />}

      <form className="filters" role="search" onSubmit={event => event.preventDefault()}>
        <label>
          Поиск
          <input type="search" placeholder="Кличка или описание" {...filter('q')} />
        </label>
        <label>
          Вид
          <select {...filter('species')}>
            <option value="">Любой</option>
            {Object.entries(speciesLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>
          Город
          <select {...filter('city')}>
            <option value="">Любой</option>
            {cities.map(city => <option key={city}>{city}</option>)}
          </select>
        </label>
        <label>
          Возраст
          <select {...filter('age')}>
            <option value="">Любой</option>
            {ageRanges.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
        </label>
      </form>

      {failed ? (
        <p role="alert">
          Не удалось загрузить питомцев.{' '}
          <button className="secondary" onClick={() => setReloads(n => n + 1)}>Повторить</button>
        </p>
      ) : pets === null ? (
        <p className="catalog-status">Загружаем питомцев…</p>
      ) : pets.length === 0 ? (
        <p className="catalog-status">
          {filtered ? 'По этим фильтрам никого не нашлось.' : 'Пока никого нет. Добавьте первого питомца.'}
        </p>
      ) : (
        <ul className="pets">
          {pets.map(pet => <PetCard key={pet.id} pet={pet} />)}
        </ul>
      )}
    </main>
  )
}
