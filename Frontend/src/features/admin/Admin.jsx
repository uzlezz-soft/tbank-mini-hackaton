import { useState } from 'react'
import Modal from '../../shared/Modal.jsx'
import { result } from '../../shared/api.js'
import { errorMessage } from '../../shared/forms.js'

const passwordKey = 'adminPassword'

function adminFetch(password, url, options = {}) {
  return fetch(url, { ...options, headers: { ...options.headers, 'X-Admin-Password': password } }).then(result)
}

function PasswordDialog({ account, password, onDone, onClose }) {
  const [value, setValue] = useState('')
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    const outcome = await adminFetch(password, `/api/admin/accounts/${account.id}/password`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: value }),
    }).catch(() => ({ ok: false, status: 0 }))
    setBusy(false)
    if (outcome.ok) onDone()
    else setMessage(outcome.errors?.password?.[0] ?? errorMessage(outcome.status))
  }

  return (
    <Modal title="Новый пароль" onClose={onClose}>
      <form onSubmit={save}>
        <p>{account.email}. Все сессии пользователя закончатся.</p>
        <label>Пароль, от 12 символов<input value={value} onChange={event => setValue(event.target.value)} autoComplete="off" /></label>
        {message && <p role="alert">{message}</p>}
        <button className="primary wide" disabled={busy}>{busy ? 'Сохраняем…' : 'Сохранить'}</button>
      </form>
    </Modal>
  )
}

export default function Admin() {
  const [password, setPassword] = useState(() => sessionStorage.getItem(passwordKey) ?? '')
  const [accounts, setAccounts] = useState(null)
  const [message, setMessage] = useState(null)
  const [editing, setEditing] = useState(null)

  async function load(secret = password) {
    const outcome = await adminFetch(secret, '/api/admin/accounts').catch(() => ({ ok: false, status: 0 }))
    if (outcome.ok) {
      sessionStorage.setItem(passwordKey, secret)
      setAccounts(outcome.data)
      setMessage(null)
    } else {
      setAccounts(null)
      setMessage(outcome.status === 401 ? 'Неверный пароль администратора.' : errorMessage(outcome.status))
    }
  }

  async function remove(account) {
    const outcome = await adminFetch(password, `/api/admin/accounts/${account.id}`, { method: 'DELETE' })
      .catch(() => ({ ok: false, status: 0 }))
    if (outcome.ok) load()
    else setMessage(errorMessage(outcome.status))
  }

  if (!accounts) {
    return (
      <form className="card form" onSubmit={event => { event.preventDefault(); load() }}>
        <h1>Админка</h1>
        <label>Пароль администратора
          <input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="off" />
        </label>
        {message && <p role="alert">{message}</p>}
        <button className="primary wide">Войти</button>
      </form>
    )
  }

  return (
    <>
      <div className="heading">
        <h1>Учётные записи</h1>
        <button className="outline" onClick={() => { sessionStorage.removeItem(passwordKey); setAccounts(null) }}>Выйти</button>
      </div>
      {message && <p role="alert">{message}</p>}
      <section className="card responses">
        {accounts.length === 0 ? <p>Пользователей пока нет.</p> : accounts.map(account => (
          <div className="response admin-row" key={account.id}>
            <div><b>{account.name}</b><small>{account.email} · {account.phoneNumber}</small></div>
            <button className="secondary" onClick={() => setEditing(account)}>Новый пароль</button>
            <button className="remove" onClick={() => remove(account)}>Удалить</button>
          </div>
        ))}
      </section>
      {editing && (
        <PasswordDialog account={editing} password={password} onClose={() => setEditing(null)}
          onDone={() => { setEditing(null); setMessage(`Пароль ${editing.email} изменён.`) }} />
      )}
    </>
  )
}
