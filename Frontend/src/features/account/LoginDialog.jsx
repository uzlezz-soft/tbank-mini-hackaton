import { useState } from 'react'
import Field from '../../shared/Field.jsx'
import Modal from '../../shared/Modal.jsx'
import useForm from '../../shared/useForm.js'
import { fetchMe, signIn } from './api.js'

function SignInForm({ registering, onUser }) {
  const form = useForm({ email: '', phoneNumber: '', name: '', password: '' })

  async function submit(event) {
    event.preventDefault()
    const { email, phoneNumber, name, password } = form.values
    const outcome = await form.submit(() => registering
      ? signIn('register', { email: email.trim(), phoneNumber: phoneNumber.trim(), name: name.trim(), password })
      : signIn('login', { email: email.trim(), password }))
    if (outcome.ok) onUser(await fetchMe())
  }

  const message = !registering && form.status === 401 ? 'Неверный email или пароль.' : form.message

  return (
    <form onSubmit={submit}>
      <Field label="Электронная почта" {...form.bind('email')} type="email" required autoComplete="email" error={form.errors.email} />
      {registering && (
        <>
          <Field label="Фамилия и имя" {...form.bind('name')} required placeholder="Иванов Иван" autoComplete="name" error={form.errors.name} />
          <Field label="Телефон" {...form.bind('phoneNumber')} type="tel" required placeholder="+79991234567" autoComplete="tel" error={form.errors.phoneNumber} />
        </>
      )}
      <Field label={registering ? 'Пароль, от 12 символов' : 'Пароль'} {...form.bind('password')} type="password" required
        minLength={registering ? 12 : undefined} maxLength={128}
        autoComplete={registering ? 'new-password' : 'current-password'} error={form.errors.password} />
      {message && <p role="alert">{message} {form.errors.form}</p>}
      <button className="primary wide" disabled={form.busy}>
        {form.busy ? 'Подождите…' : registering ? 'Зарегистрироваться' : 'Войти'}
      </button>
    </form>
  )
}

export default function LoginDialog({ onUser, onClose }) {
  const [registering, setRegistering] = useState(false)

  return (
    <Modal title={registering ? 'Регистрация волонтёра' : 'Вход волонтёра'} onClose={onClose}>
      <SignInForm key={registering} registering={registering} onUser={onUser} />
      <p className="switch-mode">
        {registering ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?'}{' '}
        <button type="button" className="link" onClick={() => setRegistering(r => !r)}>
          {registering ? 'Войти' : 'Зарегистрироваться'}
        </button>
      </p>
    </Modal>
  )
}
