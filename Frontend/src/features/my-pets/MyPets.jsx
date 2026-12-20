import { useEffect, useState } from 'react'
import Icon from '../../shared/Icon.jsx'
import Modal from '../../shared/Modal.jsx'
import PetPhoto from '../../shared/PetPhoto.jsx'
import { errorMessage } from '../../shared/forms.js'
import { deletePet, fetchMine } from './api.js'

function DeleteDialog({ pet, onDeleted, onClose }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function remove() {
    setBusy(true)
    const outcome = await deletePet(pet.id).catch(() => ({ ok: false, status: 0 }))
    setBusy(false)
    if (outcome.ok) onDeleted()
    else setMessage(errorMessage(outcome.status))
  }

  return (
    <Modal title="Удалить анкету?" onClose={onClose}>
      <p>Питомец «{pet.name}» исчезнет из каталога вместе с откликами.</p>
      {message && <p role="alert">{message}</p>}
      <button className="primary wide danger" onClick={remove} disabled={busy}>{busy ? 'Удаляем…' : 'Удалить'}</button>
    </Modal>
  )
}

export default function MyPets({ onAdd, onEdit, onOpen, onResponses }) {
  const [pets, setPets] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    let active = true
    setFailed(false)
    fetchMine()
      .then(outcome => { if (active) outcome.ok ? setPets(outcome.data) : setFailed(true) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [reloads])

  function deleted() {
    setDeleting(null)
    setReloads(n => n + 1)
  }

  let content
  if (failed) {
    content = (
      <section className="card" role="alert">
        Не удалось загрузить ваших питомцев.{' '}
        <button className="secondary" onClick={() => setReloads(n => n + 1)}>Повторить</button>
      </section>
    )
  } else if (!pets) {
    content = <p className="status">Загружаем…</p>
  } else if (pets.length === 0) {
    content = (
      <section className="card notice">
        Вы ещё не добавили ни одного питомца.
        <button className="secondary" onClick={onAdd}>Добавить первого</button>
      </section>
    )
  } else {
    content = (
      <ul className="grid">
        {pets.map(pet => (
          <li key={pet.id}>
            <button className="tile" onClick={() => onOpen(pet.id)} aria-label={`${pet.name}, открыть анкету`}>
              <PetPhoto pet={pet} />
            </button>
            <footer className="tile-actions">
              <button className="secondary petResponses" onClick={() => onResponses(pet.id)}>
                <Icon name="inbox" />Отклики{pet.adoptionRequestsCount > 0 && ` · ${pet.adoptionRequestsCount}`}
              </button>
              <button onClick={() => onEdit(pet.id)}><Icon name="edit" />Изменить</button>
              <button className="round danger" aria-label={`Удалить ${pet.name}`} title="Удалить" onClick={() => setDeleting(pet)}>
                <Icon name="trash" />
              </button>
            </footer>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <div className="heading">
        <h1>Питомцы</h1>
        <button className="primary" onClick={onAdd}><Icon name="plus" />Добавить питомца</button>
      </div>
      {content}
      {deleting && <DeleteDialog pet={deleting} onDeleted={deleted} onClose={() => setDeleting(null)} />}
    </>
  )
}
