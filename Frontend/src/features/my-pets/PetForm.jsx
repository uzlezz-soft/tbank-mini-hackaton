import { useState } from 'react'
import Field from '../../shared/Field.jsx'
import Icon from '../../shared/Icon.jsx'
import Modal from '../../shared/Modal.jsx'
import { errorMessage } from '../../shared/forms.js'
import { sexLabels, speciesLabels } from '../../shared/pets.js'
import useForm from '../../shared/useForm.js'
import { savePet, uploadPhoto } from './api.js'
import { emptyPet, petFields, toPetForm, toPetRequest } from './petForm.js'

const maxPhotos = 10

function Options({ labels }) {
  return Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)
}

export default function PetForm({ pet, shelters, onSaved, onClose }) {
  const form = useForm(pet ? toPetForm(pet) : emptyPet, petFields)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const { photos } = form.values
  const setPhotos = next => form.setValues(values => ({ ...values, photos: next }))

  async function upload(event) {
    const files = [...event.target.files].slice(0, maxPhotos - photos.length)
    event.target.value = ''
    setUploading(true)
    setUploadError('')
    const urls = []
    for (const file of files) {
      const outcome = await uploadPhoto(file).catch(() => ({ ok: false, status: 0, errors: {} }))
      if (!outcome.ok) {
        setUploadError(outcome.errors.file?.join(' ') ?? errorMessage(outcome.status))
        break
      }
      urls.push(outcome.data.url)
    }
    form.setValues(values => ({ ...values, photos: [...values.photos, ...urls] }))
    setUploading(false)
  }

  async function submit(event) {
    event.preventDefault()
    const outcome = await form.submit(() => savePet(pet?.id, toPetRequest(form.values)))
    if (outcome.ok) onSaved()
  }

  return (
    <Modal title={pet ? 'Редактировать анкету' : 'Добавить питомца'} onClose={onClose}>
      <form onSubmit={submit}>
        {photos.length > 0 && (
          <ul className="thumbs">
            {photos.map((url, i) => (
              <li key={url + i}>
                <img src={url} alt={i ? `Фото ${i + 1}` : 'Обложка'} />
                {i === 0 && <small>Обложка</small>}
                <button type="button" className="round" aria-label={`Удалить фото ${i + 1}`} onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {photos.length < maxPhotos && (
          <label className="upload">
            <Icon name="camera" />{uploading ? 'Загружаем…' : photos.length ? 'Добавить ещё фото' : 'Добавить фото'}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload} disabled={uploading} />
          </label>
        )}
        {(uploadError || form.errors.photos) && <small className="field-error">{uploadError || form.errors.photos}</small>}

        <Field label="Кличка" {...form.bind('name')} required maxLength={50} error={form.errors.name} />
        <div className="pair">
          <Field label="Вид" error={form.errors.species}>
            <select {...form.bind('species')}><Options labels={speciesLabels} /></select>
          </Field>
          <Field label="Пол" error={form.errors.sex}>
            <select {...form.bind('sex')}><Options labels={sexLabels} /></select>
          </Field>
        </div>
        <Field label="Порода" {...form.bind('breed')} maxLength={50} placeholder="Например, домашний кот" error={form.errors.breed} />
        <div className="pair">
          <Field label="Лет" {...form.bind('years')} type="number" min={0} max={30} inputMode="numeric" error={form.errors.ageMonths} />
          <Field label="Месяцев" {...form.bind('months')} type="number" min={0} max={11} inputMode="numeric" />
        </div>
        <div className="pair">
          <Field label="Вес, кг" {...form.bind('weightKg')} type="number" min={0.1} max={200} step={0.1} inputMode="decimal" error={form.errors.weightKg} />
          <Field label="Приют" error={form.errors.shelterId}>
            <select {...form.bind('shelterId')} required>
              <option value="">Выберите</option>
              {shelters.map(s => <option key={s.id} value={s.id}>{s.name}, {s.city}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Характер, через запятую" {...form.bind('traits')} placeholder="Дружелюбный, игривый" error={form.errors.traits} />
        <Field label="Здоровье и уход, через запятую" {...form.bind('care')} placeholder="Привит, стерилизован" error={form.errors.care} />
        <Field label="О питомце" error={form.errors.description}>
          <textarea {...form.bind('description')} required maxLength={2000} />
        </Field>
        {form.message && <p role="alert">{form.message} {form.errors.form}</p>}
        <button className="primary wide" disabled={form.busy || uploading}>{form.busy ? 'Сохраняем…' : 'Сохранить'}</button>
      </form>
    </Modal>
  )
}
