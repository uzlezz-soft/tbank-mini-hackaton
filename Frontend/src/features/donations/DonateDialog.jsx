import { useState } from 'react'
import Field from '../../shared/Field.jsx'
import Modal from '../../shared/Modal.jsx'
import useForm from '../../shared/useForm.js'
import { donate, fetchReport } from './api.js'
import { formatRub } from './report.js'

export default function DonateDialog({ pet, user, onShowReport, onClose }) {
  const form = useForm({ amount: '500', donorName: user?.name ?? '', comment: pet ? `Для питомца по имени ${pet.name}` : '' })
  const [raised, setRaised] = useState(null)

  async function submit(event) {
    event.preventDefault()
    const { amount, donorName, comment } = form.values
    const outcome = await form.submit(() => donate({
      amount: Number(amount), donorName: donorName.trim() || null, comment: comment.trim() || null,
    }))
    if (outcome.ok) setRaised(await fetchReport().then(report => report.raised, () => undefined))
  }

  if (raised !== null) {
    return (
      <Modal title="Спасибо!" onClose={onClose}>
        <p>
          Пожертвование {formatRub(Number(form.values.amount))} добавлено в общий сбор.
          {raised !== undefined && <> Всего собрано: <b>{formatRub(raised)}</b>.</>}
        </p>
        <div className="actions">
          <button className="secondary" onClick={onClose}>Закрыть</button>
          <button className="primary" onClick={onShowReport}>Открыть отчёт</button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title="Пожертвовать" onClose={onClose}>
      <form onSubmit={submit}>
        <p>Деньги идут в общий сбор на корм и лечение. Куда они ушли — видно в отчёте. Платёж демонстрационный: деньги не списываются.</p>
        <Field label="Сумма, ₽" {...form.bind('amount')} type="number" required min={1} max={1000000} step={1} inputMode="numeric" error={form.errors.amount} />
        <Field label="Ваше имя" {...form.bind('donorName')} maxLength={100} placeholder="Можно оставить пустым — будет «Аноним»" error={form.errors.donorName} />
        <Field label="Комментарий" error={form.errors.comment}>
          <textarea {...form.bind('comment')} maxLength={500} />
        </Field>
        {form.message && <p role="alert">{form.message} {form.errors.form}</p>}
        <button className="primary wide" disabled={form.busy}>{form.busy ? 'Отправляем…' : 'Пожертвовать'}</button>
      </form>
    </Modal>
  )
}
