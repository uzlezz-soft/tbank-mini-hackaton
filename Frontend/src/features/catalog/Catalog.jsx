import { useEffect, useState } from 'react'
import Icon from '../../shared/Icon.jsx'
import PetPhoto from '../../shared/PetPhoto.jsx'
import { fetchPets } from './api.js'
import { stepId } from './pets.js'
import PetProfile from './PetProfile.jsx'

const favoritesKey = 'favorites'

function useFavorites() {
  const [ids, setIds] = useState(() => JSON.parse(localStorage.getItem(favoritesKey) ?? '[]'))
  function toggle(id) {
    const next = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]
    localStorage.setItem(favoritesKey, JSON.stringify(next))
    setIds(next)
  }
  return [ids, toggle]
}

export default function Catalog({ view, filters, filtered, user, onFilters, onResetFilters, onDonate, onOpenMatch }) {
  const [pets, setPets] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [currentId, setCurrentId] = useState(null)
  const [favorites, toggleFavorite] = useFavorites()
  const [onlyFavorites, setOnlyFavorites] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setFailed(false)
    fetchPets(filters, controller.signal)
      .then(setPets)
      .catch(error => { if (error.name !== 'AbortError') setFailed(true) })
    return () => controller.abort()
  }, [filters, reloads])

  const matching = view === 'match'
  const shown = pets && (!matching && onlyFavorites ? pets.filter(p => favorites.includes(p.id)) : pets)
  const current = shown?.find(p => p.id === currentId) ?? shown?.[0]
  const step = delta => setCurrentId(stepId(shown, current.id, delta))

  useEffect(() => {
    if (!matching || !shown || shown.length < 2) return
    function onKey(event) {
      if (document.querySelector('dialog[open]')) return
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'ArrowRight') step(1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  function open(pet) {
    setCurrentId(pet.id)
    onOpenMatch()
  }

  let content
  if (failed) {
    content = (
      <section className="card" role="alert">
        Не удалось загрузить питомцев.{' '}
        <button className="secondary" onClick={() => setReloads(n => n + 1)}>Повторить</button>
      </section>
    )
  } else if (!shown) {
    content = <p className="status">Загружаем питомцев…</p>
  } else if (shown.length === 0) {
    content = (
      <section className="card empty">
        {onlyFavorites && !matching ? 'В избранном пока никого нет.' : filtered ? 'По этим фильтрам никого не нашлось.' : 'Здесь пока нет питомцев.'}
        {filtered && <button className="secondary" onClick={onResetFilters}>Показать всех</button>}
      </section>
    )
  } else if (matching) {
    content = (
      <>
        <article>
          <PetProfile key={current.id} pet={current} user={user} saved={favorites.includes(current.id)}
            onSave={() => toggleFavorite(current.id)} onDonate={() => onDonate(current)}
            onAdopted={() => setReloads(n => n + 1)} />
          {shown.length > 1 && (
            <>
              <button className="round prev" aria-label="Предыдущий питомец" title="Предыдущий питомец" onClick={() => step(-1)}>
                <Icon name="left" />
              </button>
              <button className="round next" aria-label="Следующий питомец" title="Следующий питомец" onClick={() => step(1)}>
                <Icon name="right" />
              </button>
            </>
          )}
        </article>
        <div className="dots">
          {shown.map(p => (
            <button key={p.id} aria-label={p.name} className={p.id === current.id ? 'current' : ''} onClick={() => setCurrentId(p.id)} />
          ))}
        </div>
      </>
    )
  } else {
    content = (
      <ul className="grid">
        {shown.map(pet => (
          <li key={pet.id}>
            <button className="tile" onClick={() => open(pet)} aria-label={`${pet.name}, открыть анкету`}>
              <PetPhoto pet={pet} />
            </button>
            <div className="tile-text">
              <p>{pet.description}</p>
              <small>{pet.shelter.name}</small>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <div className="heading">
        <h1>{matching ? 'Подбор питомца' : 'Поиск питомца'}</h1>
        <button className="outline" onClick={onFilters}>
          <Icon name="filter" />Фильтры{filtered && ' •'}
        </button>
      </div>
      {!matching && (
        <div className="switch">
          <button className={onlyFavorites ? '' : 'active'} onClick={() => setOnlyFavorites(false)}>Все питомцы</button>
          <button className={onlyFavorites ? 'active' : ''} onClick={() => setOnlyFavorites(true)}>
            <Icon name="save" />Избранное
          </button>
        </div>
      )}
      {content}
    </>
  )
}
