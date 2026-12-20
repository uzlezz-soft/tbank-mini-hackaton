import { useState } from 'react'
import Field from '../../shared/Field.jsx'
import Icon from '../../shared/Icon.jsx'
import Modal from '../../shared/Modal.jsx'
import useForm from '../../shared/useForm.js'
import { changePassword, signOut, updateMe } from './api.js'

function PasswordDialog({ onClose }) {
  const form = useForm({ currentPassword: '', newPassword: '', repeat: '' })
  const [done, setDone] = useState(false)
  const mismatch = form.values.repeat !== '' && form.values.repeat !== form.values.newPassword

  async function submit(event) {
    event.preventDefault()
    if (mismatch) return
    const { currentPassword, newPassword } = form.values
    const outcome = await form.submit(() => changePassword({ currentPassword, newPassword }))
    if (outcome.ok) setDone(true)
  }

  if (done) {
    return (
      <Modal title="Пароль изменён" onClose={onClose}>
        <p>Другие устройства, где вы входили, придётся войти заново.</p>
        <button className="primary wide" onClick={onClose}>Понятно</button>
      </Modal>
    )
  }

  return (
    <Modal title="Изменить пароль" onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="Текущий пароль" {...form.bind('currentPassword')} type="password" required autoComplete="current-password" error={form.errors.currentPassword} />
        <Field label="Новый пароль, от 12 символов" {...form.bind('newPassword')} type="password" required minLength={12} maxLength={128} autoComplete="new-password" error={form.errors.newPassword} />
        <Field label="Повторите пароль" {...form.bind('repeat')} type="password" required autoComplete="new-password" error={mismatch ? 'Пароли не совпадают.' : ''} />
        {form.message && <p role="alert">{form.message} {form.errors.form}</p>}
        <button className="primary wide" disabled={form.busy || mismatch}>{form.busy ? 'Сохраняем…' : 'Сохранить'}</button>
      </form>
    </Modal>
  )
}

export default function Account({ user, onUser, onSignedOut }) {
  const form = useForm({ name: user.name, email: user.email, phoneNumber: user.phoneNumber })
  const [saved, setSaved] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [leaving, setLeaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setSaved(false)
    const { name, email, phoneNumber } = form.values
    const outcome = await form.submit(() => updateMe({ name: name.trim(), email: email.trim(), phoneNumber: phoneNumber.trim() }))
    if (outcome.ok) {
      setSaved(true)
      onUser(outcome.data)
    }
  }

  async function leave() {
    setLeaving(true)
    await signOut()
    onSignedOut()
  }

  return (
    <>
      <div className="heading">
        <h1>Аккаунт</h1>
        <button className="outline" onClick={leave} disabled={leaving}>{leaving ? 'Выходим…' : 'Выйти'}</button>
      </div>
      <form className="card form" onSubmit={submit}>
        <h2><Icon name="user" />Личные данные</h2>
        <Field label="Фамилия и имя" {...form.bind('name')} required autoComplete="name" error={form.errors.name} />
        <Field label="Электронная почта — логин для входа" {...form.bind('email')} type="email" required autoComplete="email" error={form.errors.email} />
        <Field label="Телефон" {...form.bind('phoneNumber')} type="tel" required autoComplete="tel" error={form.errors.phoneNumber} />
        {form.message && <p role="alert">{form.message} {form.errors.form}</p>}
        {saved && <p className="saved" role="status">Сохранено.</p>}
        <div className="actions">
          <button type="button" className="secondary" onClick={() => setChangingPassword(true)}>Изменить пароль</button>
          <button className="primary" disabled={form.busy}>{form.busy ? 'Сохраняем…' : 'Сохранить'}</button>
        </div>
      </form>
      {changingPassword && <PasswordDialog onClose={() => setChangingPassword(false)} />}
    </>
  )
}
