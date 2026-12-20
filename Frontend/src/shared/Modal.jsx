import { useEffect, useId, useRef } from 'react'
import Icon from './Icon.jsx'

export default function Modal({ title, onClose, children }) {
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => { dialog.current.showModal() }, [])

  function cancel(event) {
    event.preventDefault()
    onClose()
  }

  return (
    <dialog ref={dialog} onCancel={cancel} aria-labelledby={titleId}>
      <h2 id={titleId}>
        {title}
        <button type="button" className="round" aria-label="Закрыть" title="Закрыть" onClick={onClose}>
          <Icon name="close" />
        </button>
      </h2>
      {children}
    </dialog>
  )
}
