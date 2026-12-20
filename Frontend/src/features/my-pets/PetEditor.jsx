import { useEffect, useRef, useState } from 'react'
import Field from '../../shared/Field.jsx'
import Icon from '../../shared/Icon.jsx'
import { errorMessage } from '../../shared/forms.js'
import { sexLabels, speciesLabels } from '../../shared/pets.js'
import useForm from '../../shared/useForm.js'
import { fetchPet, savePet, uploadPhoto } from './api.js'
import { addPhotos, removePhoto } from './gallery.js'
import { emptyPet, petFields, toPetForm, toPetRequest } from './petForm.js'

const maxPhotos = 10

function Options({ labels }) {
  return Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)
}

function Round({ icon, label, ...props }) {
  return <button type="button" className="round" aria-label={label} title={label} {...props}><Icon name={icon} /></button>
}

export default function PetEditor({ id, shelters, onDone }) {
  const form = useForm(emptyPet, petFields)
  const [loading, setLoading] = useState(Boolean(id))
  const [loadFailed, setLoadFailed] = useState(false)
  const [current, setCurrent] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const picker = useRef(null)
  const replacing = useRef(false)
  const { photos } = form.values

  useEffect(() => {
    if (!id) return
    fetchPet(id)
      .then(pet => form.setValues(toPetForm(pet)))
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false))
  }, [id])

  function choose(replace) {
    replacing.current = replace
    picker.current.multiple = !replace
    picker.current.click()
  }

  async function upload(event) {
    const room = replacing.current ? 1 : maxPhotos - photos.length
    const files = [...event.target.files].slice(0, room)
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
    const next = addPhotos(photos, current, urls, replacing.current)
    form.setValues(values => ({ ...values, photos: next.photos }))
    setCurrent(next.current)
    setUploading(false)
  }

  function remove() {
    const next = removePhoto(photos, current)
    form.setValues(values => ({ ...values, photos: next.photos }))
    setCurrent(next.current)
  }

  async function submit(event) {
    event.preventDefault()
    const outcome = await form.submit(() => savePet(id, toPetRequest(form.values)))
    if (outcome.ok) onDone()
  }

  const heading = (
    <div className="heading">
      <h1>{id ? 'Редактировать анкету' : 'Добавить питомца'}</h1>
      <button className="outline" onClick={onDone}><Icon name="left" />Питомцы</button>
    </div>
  )

  if (loading) return <>{heading}<p className="status">Загружаем анкету…</p></>
  if (loadFailed) return <>{heading}<section className="card" role="alert">Не удалось загрузить анкету. Возможно, её уже удалили.</section></>

  const photoError = uploadError || form.errors.photos

  return (
    <>
      {heading}
      <form className="profile editor" onSubmit={submit}>
        <div className="photo">
          <div className="gallery-area">
            {photos.length === 0 ? (
              <button type="button" className="add-photo" onClick={() => choose(false)} disabled={uploading}>
                <Icon name="camera" />{uploading ? 'Загружаем…' : 'Добавить фото'}
              </button>
            ) : (
              <>
                <img src={photos[current]} alt={current ? `Фото ${current + 1}` : 'Обложка'} />
                <div className="photoTools">
                  {photos.length < maxPhotos && <Round icon="plus" label="Добавить фото" onClick={() => choose(false)} disabled={uploading} />}
                  <Round icon="camera" label="Заменить фото" onClick={() => choose(true)} disabled={uploading} />
                  <Round icon="trash" label="Удалить фото" onClick={remove} disabled={uploading} />
                </div>
                {photos.length > 1 && (
                  <div className="pager">
                    <Round icon="left" label="Предыдущее фото" onClick={() => setCurrent(c => c - 1)} disabled={current === 0} />
                    {current + 1} / {photos.length}
                    <Round icon="right" label="Следующее фото" onClick={() => setCurrent(c => c + 1)} disabled={current === photos.length - 1} />
                  </div>
                )}
              </>
            )}
          </div>
          <input ref={picker} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} />
          <div className="caption">
            {photoError && <p className="photo-error" role="alert">{photoError}</p>}
            <Field label="Кличка" {...form.bind('name')} required maxLength={50} error={form.errors.name} />
            <div className="pair">
              <Field label="Возраст, лет" {...form.bind('years')} type="number" min={0} max={30} inputMode="numeric" error={form.errors.ageMonths} />
              <Field label="и месяцев" {...form.bind('months')} type="number" min={0} max={11} inputMode="numeric" />
            </div>
          </div>
        </div>

        <div className="details">
          <section className="card">
            <h2><Icon name="paw" />О питомце</h2>
            <div className="pair">
              <Field label="Вид" error={form.errors.species}>
                <select {...form.bind('species')}><Options labels={speciesLabels} /></select>
              </Field>
              <Field label="Порода" {...form.bind('breed')} maxLength={50} error={form.errors.breed} />
              <Field label="Пол" error={form.errors.sex}>
                <select {...form.bind('sex')}><Options labels={sexLabels} /></select>
              </Field>
              <Field label="Вес, кг" {...form.bind('weightKg')} type="number" min={0.1} max={200} step={0.1} inputMode="decimal" error={form.errors.weightKg} />
            </div>
            <Field label="Приют" error={form.errors.shelterId}>
              <select {...form.bind('shelterId')} required>
                <option value="">Выберите приют</option>
                {shelters.map(s => <option key={s.id} value={s.id}>{s.name}, {s.city}</option>)}
              </select>
            </Field>
            <Field label="История питомца" error={form.errors.description}>
              <textarea {...form.bind('description')} required maxLength={2000} placeholder="Расскажите о привычках питомца" />
            </Field>
          </section>
          <section className="card">
            <h2><Icon name="sun" />Характер</h2>
            <Field label="Черты характера, через запятую" {...form.bind('traits')} placeholder="Дружелюбный, игривый" error={form.errors.traits} />
          </section>
          <section className="card">
            <h2><Icon name="health" />Здоровье и уход</h2>
            <Field label="Прививки и особенности ухода, через запятую" {...form.bind('care')} placeholder="Привит, стерилизован" error={form.errors.care} />
          </section>
          {form.message && <p role="alert">{form.message} {form.errors.form}</p>}
          <div className="actions">
            <button className="primary" disabled={form.busy || uploading}><Icon name="check" />{form.busy ? 'Сохраняем…' : 'Сохранить'}</button>
            <button type="button" className="secondary" onClick={onDone}>Отмена</button>
          </div>
        </div>
      </form>
    </>
  )
}
