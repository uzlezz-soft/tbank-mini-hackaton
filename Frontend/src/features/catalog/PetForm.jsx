import { useState } from 'react'
import { createPet } from './api.js'
import { fieldErrors, speciesLabels, toPetRequest } from './pets.js'

const emptyForm = { name: '', species: 'cat', years: '', months: '', description: '', photos: '', shelterId: '' }

function FieldError({ text }) {
  return text ? <small className="field-error">{text}</small> : null
}

export default function PetForm({ shelters, onCreated, onCancel }) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const field = name => ({
    name,
    value: form[name],
    onChange: event => setForm(current => ({ ...current, [name]: event.target.value })),
  })

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setMessage('')
    try {
      const result = await createPet(toPetRequest(form))
      if (result.ok) return onCreated()
      setErrors(fieldErrors(result.errors ?? {}))
      setMessage(result.error)
    } catch {
      setMessage('Нет связи с сервером. Попробуйте ещё раз.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="pet-form" onSubmit={submit} aria-labelledby="pet-form-title">
      <h2 id="pet-form-title">Новый питомец</h2>

      <label>
        Кличка
        <input {...field('name')} required maxLength={50} />
        <FieldError text={errors.name} />
      </label>

      <label>
        Вид
        <select {...field('species')}>
          {Object.entries(speciesLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <FieldError text={errors.species} />
      </label>

      <fieldset>
        <legend>Возраст</legend>
        <label>
          Лет
          <input {...field('years')} type="number" min={0} max={30} inputMode="numeric" />
        </label>
        <label>
          Месяцев
          <input {...field('months')} type="number" min={0} max={11} inputMode="numeric" />
        </label>
        <FieldError text={errors.ageMonths} />
      </fieldset>

      <label>
        Приют
        <select {...field('shelterId')} required>
          <option value="">Выберите приют</option>
          {shelters.map(s => <option key={s.id} value={s.id}>{s.name}, {s.city}</option>)}
        </select>
        {shelters.length === 0 && <small>Приюты не загрузились. Обновите страницу.</small>}
        <FieldError text={errors.shelterId} />
      </label>

      <label className="wide">
        Описание
        <textarea {...field('description')} required maxLength={2000} rows={4} />
        <FieldError text={errors.description} />
      </label>

      <label className="wide">
        Ссылки на фото, по одной в строке. Первая станет обложкой
        <textarea {...field('photos')} required rows={3} placeholder="https://…/barsik.jpg" />
        <FieldError text={errors.photos} />
      </label>

      {message && <p role="alert" className="wide">{message} {errors.form}</p>}

      <div className="form-actions wide">
        <button disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить'}</button>
        <button type="button" className="secondary" onClick={onCancel}>Отмена</button>
      </div>
    </form>
  )
}
