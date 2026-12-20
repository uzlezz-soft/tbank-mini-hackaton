import Field from '../../shared/Field.jsx'
import Modal from '../../shared/Modal.jsx'
import useForm from '../../shared/useForm.js'
import { recordExpense } from './api.js'
import { categoryLabels, todayUtc } from './report.js'

export default function ExpenseDialog({ onSaved, onClose }) {
  const form = useForm({ amount: '', category: 'food', description: '', spentAt: todayUtc() })

  async function submit(event) {
    event.preventDefault()
    const { amount, category, description, spentAt } = form.values
    const outcome = await form.submit(() => recordExpense({ amount: Number(amount), category, description: description.trim(), spentAt }))
    if (outcome.ok) onSaved()
  }

  return (
    <Modal title="Добавить расход" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="pair">
          <Field label="Сумма, ₽" {...form.bind('amount')} type="number" required min={1} max={1000000} step={1} inputMode="numeric" error={form.errors.amount} />
          <Field label="Категория" error={form.errors.category}>
            <select {...form.bind('category')}>
              {Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="На что потратили" {...form.bind('description')} required maxLength={500} placeholder="Корм на месяц, 20 кг" error={form.errors.description} />
        <Field label="Дата" {...form.bind('spentAt')} type="date" required max={todayUtc()} error={form.errors.spentAt} />
        {form.message && <p role="alert">{form.message} {form.errors.form}</p>}
        <button className="primary wide" disabled={form.busy}>{form.busy ? 'Сохраняем…' : 'Сохранить'}</button>
      </form>
    </Modal>
  )
}
