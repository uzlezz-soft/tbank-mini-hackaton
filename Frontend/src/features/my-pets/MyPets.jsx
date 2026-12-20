import { useEffect, useState } from 'react'
import Icon from '../../shared/Icon.jsx'
import Modal from '../../shared/Modal.jsx'
import PetPhoto from '../../shared/PetPhoto.jsx'
import { errorMessage } from '../../shared/forms.js'
import { deletePet, fetchMine } from './api.js'
import PetForm from './PetForm.jsx'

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
      <p>Питомец «{pet.name}» исчезнет из каталога вместе с заявками.</p>
      {message && <p role="alert">{message}</p>}
      <button className="primary wide danger" onClick={remove} disabled={busy}>{busy ? 'Удаляем…' : 'Удалить'}</button>
    </Modal>
  )
}

export default function MyPets({ user, shelters, onLogin }) {
  const [pets, setPets] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    if (!user) return
    let active = true
    setFailed(false)
    fetchMine()
      .then(outcome => { if (active) outcome.ok ? setPets(outcome.data) : setFailed(true) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [user, reloads])

  function changed() {
    setEditing(null)
    setDeleting(null)
    setReloads(n => n + 1)
  }

  const heading = (
    <div className="heading">
      <h1>Мои питомцы</h1>
      {user && <button className="primary" onClick={() => setEditing('new')}><Icon name="plus" />Добавить питомца</button>}
    </div>
  )

  if (!user) {
    return (
      <>
        {heading}
        <section className="card empty">
          Войдите как волонтёр, чтобы добавлять питомцев и править их анкеты.
          <button className="primary" onClick={onLogin}>Войти</button>
        </section>
      </>
    )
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
      <section className="card empty">
        Вы ещё не добавили ни одного питомца.
        <button className="secondary" onClick={() => setEditing('new')}>Добавить первого</button>
      </section>
    )
  } else {
    content = (
      <ul className="grid">
        {pets.map(pet => (
          <li key={pet.id}>
            <PetPhoto pet={pet} />
            <footer className="tile-actions">
              <button onClick={() => setEditing(pet)}><Icon name="edit" />Изменить</button>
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
      {heading}
      {content}
      {editing && (
        <PetForm pet={editing === 'new' ? null : editing} shelters={shelters} onSaved={changed} onClose={() => setEditing(null)} />
      )}
      {deleting && <DeleteDialog pet={deleting} onDeleted={changed} onClose={() => setDeleting(null)} />}
    </>
  )
}
