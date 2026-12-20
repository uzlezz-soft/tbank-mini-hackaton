import { useState } from 'react'
import Field from '../../shared/Field.jsx'
import Icon from '../../shared/Icon.jsx'
import useForm from '../../shared/useForm.js'
import { fetchMe, signIn, signOut } from './api.js'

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
    <form className="card form" onSubmit={submit}>
      <h2><Icon name="user" />{registering ? 'Регистрация волонтёра' : 'Вход'}</h2>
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

export default function Account({ user, onUser }) {
  const [registering, setRegistering] = useState(false)
  const [leaving, setLeaving] = useState(false)

  async function leave() {
    setLeaving(true)
    await signOut()
    setLeaving(false)
    onUser(null)
  }

  if (user) {
    return (
      <>
        <div className="heading"><h1>Аккаунт</h1></div>
        <section className="card form">
          <h2><Icon name="user" />Личные данные</h2>
          <dl className="profile-data">
            <div><dt>Фамилия и имя</dt><dd>{user.name}</dd></div>
            <div><dt>Электронная почта</dt><dd>{user.email}</dd></div>
            <div><dt>Телефон</dt><dd>{user.phoneNumber}</dd></div>
          </dl>
          <button className="secondary wide" onClick={leave} disabled={leaving}>{leaving ? 'Выходим…' : 'Выйти'}</button>
        </section>
      </>
    )
  }

  return (
    <>
      <div className="heading"><h1>Аккаунт</h1></div>
      <div className="switch">
        <button className={registering ? '' : 'active'} onClick={() => setRegistering(false)}>Вход</button>
        <button className={registering ? 'active' : ''} onClick={() => setRegistering(true)}>Регистрация</button>
      </div>
      <SignInForm key={registering} registering={registering} onUser={onUser} />
    </>
  )
}
