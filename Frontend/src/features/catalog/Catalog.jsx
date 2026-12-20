import { useEffect, useRef, useState } from 'react'
import Icon from '../../shared/Icon.jsx'
import PetPhoto from '../../shared/PetPhoto.jsx'
import { fetchPets } from './api.js'
import { chips, noFilters, stepId, swipeStep } from './pets.js'
import PetProfile from './PetProfile.jsx'

const likesKey = 'likes'

function useLikes() {
  const [ids, setIds] = useState(() => JSON.parse(localStorage.getItem(likesKey) ?? '[]'))
  function toggle(id) {
    const next = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]
    localStorage.setItem(likesKey, JSON.stringify(next))
    setIds(next)
  }
  return [ids, toggle]
}

export default function Catalog({ view, filters, currentId, user, onFilters, onFiltersChange, onSelect }) {
  const [pets, setPets] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [likes, toggleLike] = useLikes()
  const matching = view === 'match'
  const apiFilters = matching ? { ...filters, q: '' } : filters
  const { species, sex, city, age, q } = apiFilters

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      setFailed(false)
      fetchPets({ species, sex, city, age, q }, controller.signal)
        .then(setPets)
        .catch(error => { if (error.name !== 'AbortError') setFailed(true) })
    }, q ? 250 : 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [species, sex, city, age, q, reloads])

  const shown = pets && (filters.liked ? pets.filter(p => likes.includes(p.id)) : pets)
  const current = shown?.find(p => p.id === currentId) ?? shown?.[0]
  const step = delta => onSelect(stepId(shown, current.id, delta), { replace: true })
  const touch = useRef(null)
  function swiped(event) {
    const start = touch.current
    const end = event.changedTouches[0]
    const delta = start && swipeStep(end.clientX - start.clientX, end.clientY - start.clientY)
    if (delta && shown.length > 1) step(delta)
  }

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
      <section className="card notice">
        Питомцев не найдено.
        <button className="secondary" onClick={() => onFiltersChange(noFilters)}>Показать всех</button>
      </section>
    )
  } else if (matching) {
    content = (
      <>
        <article onTouchStart={event => { touch.current = event.touches[0] }} onTouchEnd={swiped}>
          <PetProfile key={current.id} pet={current} user={user} liked={likes.includes(current.id)}
            onLike={() => toggleLike(current.id)} onAdopted={() => setReloads(n => n + 1)} />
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
            <button key={p.id} aria-label={p.name} className={p.id === current.id ? 'current' : ''}
              onClick={() => onSelect(p.id, { replace: true })} />
          ))}
        </div>
      </>
    )
  } else {
    content = (
      <ul className="grid">
        {shown.map(pet => (
          <li key={pet.id}>
            <button className="tile" onClick={() => onSelect(pet.id)} aria-label={`${pet.name}, открыть анкету`}>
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
        <div className="filterBar">
          {chips(filters).map(chip => (
            <button key={chip.key} className={`chip ${chip.liked ? 'liked' : ''}`} aria-label={`Снять фильтр «${chip.label}»`}
              onClick={() => onFiltersChange({ ...filters, [chip.key]: '' })}>
              {chip.liked && <Icon name="heart" />}{chip.label}<Icon name="close" />
            </button>
          ))}
        </div>
        <button className="outline" onClick={onFilters}><Icon name="filter" />Фильтры</button>
      </div>
      {!matching && (
        <label className="search">
          <Icon name="search" />
          <input type="search" aria-label="Поиск по кличке или породе" placeholder="Кличка или порода" value={filters.q}
            onChange={event => onFiltersChange({ ...filters, q: event.target.value }, { replace: true })} />
        </label>
      )}
      {content}
    </>
  )
}
