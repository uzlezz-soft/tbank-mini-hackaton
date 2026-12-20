import { useState } from 'react'
import Modal from '../../shared/Modal.jsx'
import { sexLabels, speciesLabels } from '../../shared/pets.js'
import { ageRanges, noFilters } from './pets.js'

export default function FiltersDialog({ cityOnly, filters, cities, onApply, onClose }) {
  const [draft, setDraft] = useState(filters)
  const bind = name => ({ value: draft[name], onChange: event => setDraft(d => ({ ...d, [name]: event.target.value })) })

  function submit(event) {
    event.preventDefault()
    onApply(draft)
  }

  return (
    <Modal title={cityOnly ? 'Город' : 'Фильтры'} onClose={onClose}>
      <form onSubmit={submit} role="search">
        <label>
          Город
          <select {...bind('city')}>
            <option value="">Все города</option>
            {cities.map(city => <option key={city}>{city}</option>)}
          </select>
        </label>
        {!cityOnly && (
          <>
            <label>
              Кличка или описание
              <input type="search" {...bind('q')} placeholder="Например, ласковый" />
            </label>
            <div className="pair">
              <label>
                Вид питомца
                <select {...bind('species')}>
                  <option value="">Все</option>
                  {Object.entries(speciesLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label>
                Пол
                <select {...bind('sex')}>
                  <option value="">Любой</option>
                  {Object.entries(sexLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            </div>
            <label>
              Возраст
              <select {...bind('age')}>
                <option value="">Любой</option>
                {ageRanges.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </label>
            <button type="button" className="secondary wide" onClick={() => onApply(noFilters)}>Сбросить фильтры</button>
          </>
        )}
        <button className="primary wide">Применить</button>
      </form>
    </Modal>
  )
}
