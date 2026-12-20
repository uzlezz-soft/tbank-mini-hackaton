import { useState } from 'react'
import Field from '../../shared/Field.jsx'
import Modal from '../../shared/Modal.jsx'
import useForm from '../../shared/useForm.js'
import { adopt } from './api.js'
import { contactsRequest } from './pets.js'

const fields = ['name', 'phone', 'telegram', 'email', 'contacts']

export default function AdoptDialog({ pet, user, onDone, onClose }) {
  const form = useForm({ name: user?.name ?? '', phone: user?.phoneNumber ?? '', telegram: '', email: user?.email ?? '' }, fields)
  const [missing, setMissing] = useState(false)
  const [sent, setSent] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const request = contactsRequest(form.values)
    setMissing(!request)
    if (!request) return
    const outcome = await form.submit(() => adopt(pet.id, request))
    if (outcome.ok) {
      setSent(true)
      onDone()
    }
  }

  if (sent) {
    return (
      <Modal title="Заявка отправлена" onClose={onClose}>
        <p>Волонтёр приюта «{pet.shelter.name.replace(/^Приют\s+/, '').replace(/^«|»$/g, '')}» свяжется с вами, чтобы договориться о знакомстве с питомцем по имени {pet.name}.</p>
        <button className="primary wide" onClick={onClose}>Понятно</button>
      </Modal>
    )
  }

  const contactsError = missing ? 'Укажите телефон, Telegram или почту.' : form.errors.contacts

  return (
    <Modal title="Забрать домой" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <p>Питомец — {pet.name}. Оставьте телефон, Telegram или почту. Волонтёр свяжется с вами, чтобы договориться о знакомстве.</p>
        <Field label="ФИО" {...form.bind('name')} maxLength={100} autoComplete="name" error={form.errors.name} />
        <Field label="Телефон" {...form.bind('phone')} type="tel" placeholder="+79991234567" autoComplete="tel" error={form.errors.phone} />
        <Field label="Telegram" {...form.bind('telegram')} placeholder="@username" error={form.errors.telegram} />
        <Field label="Электронная почта" {...form.bind('email')} type="email" autoComplete="email" error={form.errors.email} />
        {contactsError && <p role="alert">{contactsError}</p>}
        {form.message && !form.errors.contacts && <p role="alert">{form.message} {form.errors.form}</p>}
        <button className="primary wide" disabled={form.busy}>{form.busy ? 'Отправляем…' : 'Отправить заявку'}</button>
      </form>
    </Modal>
  )
}
