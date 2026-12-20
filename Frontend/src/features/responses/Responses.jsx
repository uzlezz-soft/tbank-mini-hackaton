import { useEffect, useState } from 'react'
import Icon from '../../shared/Icon.jsx'
import Modal from '../../shared/Modal.jsx'
import { authFetch, result } from '../../shared/api.js'
import { errorMessage } from '../../shared/forms.js'
import { speciesLabels } from '../../shared/pets.js'

const fetchResponses = () => authFetch('/api/adoption-requests/mine').then(result)
const deleteResponse = id => authFetch(`/api/adoption-requests/${id}`, { method: 'DELETE' }).then(result)

const contactRows = [['ФИО', 'name'], ['Телефон', 'phone'], ['Telegram', 'telegram'], ['Электронная почта', 'email'], ['Комментарий', 'comment']]

function DetailsDialog({ response, onClose }) {
  return (
    <Modal title="Данные откликнувшегося" onClose={onClose}>
      <p>Питомец — {response.pet.name}</p>
      <dl className="profile-data">
        {contactRows.filter(([, key]) => key !== 'comment' || response.comment).map(([label, key]) => (
          <div key={key}><dt>{label}</dt><dd>{response[key] ?? 'Не указано'}</dd></div>
        ))}
      </dl>
      <button className="primary wide" onClick={onClose}>Закрыть</button>
    </Modal>
  )
}

function DeleteDialog({ response, onDeleted, onClose }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function remove() {
    setBusy(true)
    const outcome = await deleteResponse(response.id).catch(() => ({ ok: false, status: 0 }))
    setBusy(false)
    if (outcome.ok) onDeleted()
    else setMessage(errorMessage(outcome.status))
  }

  return (
    <Modal title="Удалить отклик?" onClose={onClose}>
      <p>Питомец — {response.pet.name}. Остальные отклики сохранятся.</p>
      {message && <p role="alert">{message}</p>}
      <button className="primary wide danger" onClick={remove} disabled={busy}>{busy ? 'Удаляем…' : 'Удалить'}</button>
    </Modal>
  )
}

export default function Responses() {
  const [responses, setResponses] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [showing, setShowing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    let active = true
    setFailed(false)
    fetchResponses()
      .then(outcome => { if (active) outcome.ok ? setResponses(outcome.data) : setFailed(true) })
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
        Не удалось загрузить отклики.{' '}
        <button className="secondary" onClick={() => setReloads(n => n + 1)}>Повторить</button>
      </section>
    )
  } else if (!responses) {
    content = <p className="status">Загружаем…</p>
  } else {
    content = (
      <section className="card responses">
        {responses.length === 0 ? <p>На ваших питомцев пока нет откликов.</p> : responses.map(response => (
          <div className="response" key={response.id}>
            <img src={response.pet.photo} alt="" />
            <div><b>{response.pet.name}</b><small>{speciesLabels[response.pet.species]}</small></div>
            <button className="secondary" onClick={() => setShowing(response)}><Icon name="user" />Данные откликнувшегося</button>
            <button className="remove" onClick={() => setDeleting(response)}><Icon name="trash" />Удалить</button>
          </div>
        ))}
      </section>
    )
  }

  return (
    <>
      <div className="heading"><h1>Отклики</h1></div>
      {content}
      {showing && <DetailsDialog response={showing} onClose={() => setShowing(null)} />}
      {deleting && <DeleteDialog response={deleting} onDeleted={deleted} onClose={() => setDeleting(null)} />}
    </>
  )
}
