import { useState } from 'react'
import { errorMessage, fieldErrors } from './forms.js'

const idle = { busy: false, errors: {}, message: '', status: 0 }

export default function useForm(initial, fields = Object.keys(initial)) {
  const [values, setValues] = useState(initial)
  const [state, setState] = useState(idle)

  const bind = name => ({
    name,
    value: values[name],
    onChange: event => setValues(current => ({ ...current, [name]: event.target.value })),
  })

  async function submit(action) {
    setState({ ...idle, busy: true })
    try {
      const outcome = await action()
      setState(outcome.ok ? idle : {
        busy: false,
        errors: fieldErrors(outcome.errors, fields),
        message: errorMessage(outcome.status),
        status: outcome.status,
      })
      return outcome
    } catch {
      setState({ ...idle, message: 'Нет связи с сервером. Попробуйте ещё раз.' })
      return { ok: false }
    }
  }

  return { values, setValues, bind, submit, ...state }
}
