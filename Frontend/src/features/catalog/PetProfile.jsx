import { useState } from 'react'
import Icon from '../../shared/Icon.jsx'
import PetPhoto from '../../shared/PetPhoto.jsx'
import { sexLabels, speciesLabels } from '../../shared/pets.js'
import AdoptDialog from './AdoptDialog.jsx'

const traitIcons = ['sun', 'bolt', 'heart']

export default function PetProfile({ pet, user, saved, onSave, onDonate, onAdopted }) {
  const [photo, setPhoto] = useState(0)
  const [adopting, setAdopting] = useState(false)
  const saveLabel = saved ? 'Убрать из избранного' : 'В избранное'
  const facts = [
    ['Порода', pet.breed ?? speciesLabels[pet.species]],
    ['Пол', sexLabels[pet.sex] ?? '—'],
    ['Вес', pet.weightKg ? `${pet.weightKg.toLocaleString('ru-RU')} кг` : '—'],
  ]

  return (
    <div className="profile">
      <PetPhoto pet={pet} photo={pet.photos[photo]}>
        <button className={`round save ${saved ? 'marked' : ''}`} aria-label={saveLabel} title={saveLabel} onClick={onSave}>
          <Icon name="save" />
        </button>
        {pet.photos.length > 1 && (
          <div className="gallery">
            {pet.photos.map((url, i) => (
              <button key={url + i} aria-label={`Фото ${i + 1}`} className={i === photo ? 'current' : ''} onClick={() => setPhoto(i)} />
            ))}
          </div>
        )}
      </PetPhoto>

      <div className="details">
        <section className="card">
          <h2><Icon name="paw" />О питомце</h2>
          <div className="facts">
            {facts.map(([label, value]) => <div key={label}><small>{label}</small>{value}</div>)}
          </div>
          <p>{pet.description}</p>
          <p className="shelter"><Icon name="home" />{pet.shelter.name}, {pet.shelter.city}</p>
          {pet.adoptionRequestsCount > 0 && <p className="interest">Уже хотят забрать: {pet.adoptionRequestsCount}</p>}
        </section>

        {pet.traits?.length > 0 && (
          <section className="card">
            <h2><Icon name="sun" />Характер</h2>
            <div className="tags">
              {pet.traits.map((trait, i) => <span key={trait + i}><Icon name={traitIcons[i % 3]} />{trait}</span>)}
            </div>
          </section>
        )}

        {pet.care?.length > 0 && (
          <section className="card">
            <h2><Icon name="health" />Здоровье и уход</h2>
            <div className="care">
              {pet.care.map((item, i) => <span key={item + i}><Icon name="check" />{item}</span>)}
            </div>
          </section>
        )}

        <div className="actions">
          <button className="primary" onClick={() => setAdopting(true)}><Icon name="home" />Забрать домой</button>
          <button className="secondary" onClick={onDonate}><Icon name="give" />Пожертвовать</button>
        </div>
      </div>

      {adopting && <AdoptDialog pet={pet} user={user} onDone={onAdopted} onClose={() => setAdopting(false)} />}
    </div>
  )
}
