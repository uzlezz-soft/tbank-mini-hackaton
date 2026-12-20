import { useState } from 'react'
import Field from '../../shared/Field.jsx'
import Modal from '../../shared/Modal.jsx'
import useForm from '../../shared/useForm.js'
import { adopt } from './api.js'

export default function AdoptDialog({ pet, user, onDone, onClose }) {
  const form = useForm({ name: user?.name ?? '', phone: user?.phoneNumber ?? '', comment: '' })
  const [sent, setSent] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const { name, phone, comment } = form.values
    const outcome = await form.submit(() => adopt(pet.id, { name: name.trim(), phone: phone.trim(), comment: comment.trim() || null }))
    if (outcome.ok) {
      setSent(true)
      onDone()
    }
  }

  if (sent) {
    return (
      <Modal title="Заявка отправлена" onClose={onClose}>
        <p>Приют «{pet.shelter.name}» свяжется с вами, чтобы познакомить с питомцем по имени {pet.name}.</p>
        <button className="primary wide" onClick={onClose}>Понятно</button>
      </Modal>
    )
  }

  return (
    <Modal title="Забрать домой" onClose={onClose}>
      <form onSubmit={submit}>
        <p>Питомец — {pet.name}. Оставьте контакты для знакомства.</p>
        <Field label="Ваше имя" {...form.bind('name')} required maxLength={100} autoComplete="name" error={form.errors.name} />
        <Field label="Телефон" {...form.bind('phone')} type="tel" required placeholder="+79991234567" autoComplete="tel" error={form.errors.phone} />
        <Field label="Комментарий" error={form.errors.comment}>
          <textarea {...form.bind('comment')} maxLength={500} placeholder="Например, есть ли опыт с животными" />
        </Field>
        {form.message && <p role="alert">{form.message} {form.errors.form}</p>}
        <button className="primary wide" disabled={form.busy}>{form.busy ? 'Отправляем…' : 'Отправить заявку'}</button>
      </form>
    </Modal>
  )
}
