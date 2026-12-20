import Icon from './Icon.jsx'
import { formatAge } from './pets.js'

export default function PetPhoto({ pet, photo = pet.photos[0], children }) {
  return (
    <div className="photo">
      <img src={photo} alt={pet.name} />
      {children}
      <div className="caption">
        <strong>
          {pet.name}
          {pet.sex && <i className={`sex ${pet.sex}`}><Icon name={pet.sex} /></i>}
        </strong>
        <div><Icon name="pin" />{pet.shelter.city} <b>·</b> {formatAge(pet.ageMonths)}</div>
      </div>
    </div>
  )
}
