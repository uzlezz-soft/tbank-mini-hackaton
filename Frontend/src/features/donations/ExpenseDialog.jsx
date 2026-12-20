import Field from '../../shared/Field.jsx'
import Modal from '../../shared/Modal.jsx'
import useForm from '../../shared/useForm.js'
import { recordExpense } from './api.js'
import { categoryLabels, todayUtc } from './report.js'

export default function ExpenseDialog({ onSaved, onClose }) {
  const form = useForm({ title: '', description: '', amount: '', category: 'food', spentAt: todayUtc() })

  async function submit(event) {
    event.preventDefault()
    const { title, description, amount, category, spentAt } = form.values
    const outcome = await form.submit(() => recordExpense({
      title: title.trim(), description: description.trim(), amount: Number(amount), category, spentAt,
    }))
    if (outcome.ok) onSaved()
  }

  return (
    <Modal title="Добавить трату" onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="Название" {...form.bind('title')} required maxLength={100} placeholder="Корм для собак" error={form.errors.title} />
        <Field label="Описание" error={form.errors.description}>
          <textarea {...form.bind('description')} required maxLength={500} placeholder="Сухой корм для пяти собак на месяц" />
        </Field>
        <div className="pair">
          <Field label="Сумма, ₽" {...form.bind('amount')} type="number" required min={1} max={1000000} step={1} inputMode="numeric" error={form.errors.amount} />
          <Field label="Категория" error={form.errors.category}>
            <select {...form.bind('category')}>
              {Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Дата" {...form.bind('spentAt')} type="date" required max={todayUtc()} error={form.errors.spentAt} />
        <small>Трата появится в публичном отчёте.</small>
        {form.message && <p role="alert">{form.message} {form.errors.form}</p>}
        <button className="primary wide" disabled={form.busy}>{form.busy ? 'Сохраняем…' : 'Добавить трату'}</button>
      </form>
    </Modal>
  )
}
