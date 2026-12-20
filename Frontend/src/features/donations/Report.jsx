import { useEffect, useState } from 'react'
import Icon from '../../shared/Icon.jsx'
import { plural } from '../../shared/pets.js'
import { fetchReport } from './api.js'
import ExpenseDialog from './ExpenseDialog.jsx'
import { barShares, categoryLabels, formatDate, formatRub } from './report.js'
import './report.css'

const lastDays = 14

export default function Report({ user }) {
  const [report, setReport] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reloads, setReloads] = useState(0)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setFailed(false)
    fetchReport(controller.signal)
      .then(setReport)
      .catch(error => { if (error.name !== 'AbortError') setFailed(true) })
    return () => controller.abort()
  }, [reloads])

  function saved() {
    setAdding(false)
    setReloads(n => n + 1)
  }

  const heading = (
    <div className="heading">
      <h1>{user ? 'Отчётность' : 'Отчёт о пожертвованиях'}</h1>
      {user && <button className="primary" onClick={() => setAdding(true)}><Icon name="plus" />Добавить трату</button>}
    </div>
  )

  if (failed) {
    return (
      <>
        {heading}
        <section className="card" role="alert">
          Не удалось загрузить отчёт.{' '}
          <button className="secondary" onClick={() => setReloads(n => n + 1)}>Повторить</button>
        </section>
      </>
    )
  }
  if (!report) return <>{heading}<p className="status">Загружаем отчёт…</p></>

  const categoryShares = barShares(report.spentByCategory.map(c => c.amount))
  const days = report.raisedByDay.slice(-lastDays)
  const dayShares = barShares(days.map(d => d.amount))

  return (
    <>
      {heading}
      <div className="totals">
        <section className="card">
          Собрано<strong>{formatRub(report.raised)}</strong>
          <small>{report.donationsCount} {plural(report.donationsCount, 'пожертвование', 'пожертвования', 'пожертвований')}</small>
        </section>
        <section className="card">Потрачено<strong>{formatRub(report.spent)}</strong><small>на корм, лечение и уход</small></section>
        <section className={`card ${report.balance < 0 ? 'negative' : ''}`}>
          Остаток<strong>{formatRub(report.balance)}</strong>
          <small>{report.balance < 0 ? 'потратили больше, чем собрали' : 'ждёт следующих трат'}</small>
        </section>
      </div>

      <section className="card ledger">
        <h2><Icon name="report" />Все траты</h2>
        {report.expenses.length === 0 ? <p>Трат пока нет.</p> : (
          <>
            <div className="columns" aria-hidden="true"><small>Название</small><small>Описание</small><small>Сумма</small></div>
            <ul>
              {report.expenses.map(e => (
                <li className="expense" key={e.id}>
                  <div>{e.title ?? categoryLabels[e.category]}<small>{e.title && `${categoryLabels[e.category]} · `}{formatDate(e.spentAt)}</small></div>
                  <div>{e.description}</div>
                  <div>{formatRub(e.amount)}</div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <div className="report-columns">
        <section className="card">
          <h2><Icon name="health" />На что ушли деньги</h2>
          <ul className="bars">
            {report.spentByCategory.map((c, i) => (
              <li key={c.category} title={`${categoryLabels[c.category]}: ${formatRub(c.amount)}`}>
                <span>{categoryLabels[c.category]}</span>
                <div className="track"><div style={{ width: `${categoryShares[i]}%` }} /></div>
                <b>{formatRub(c.amount)}</b>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2><Icon name="give" />Сбор по дням</h2>
          {days.length === 0 ? <p>Пожертвований пока нет — станьте первым.</p> : (
            <ol className="day-bars" aria-label="Сумма пожертвований по дням">
              {days.map((d, i) => (
                <li key={d.date} title={`${formatDate(d.date)}: ${formatRub(d.amount)}`}>
                  <div className="column"><div style={{ height: `${Math.max(dayShares[i], 2)}%` }} /></div>
                  <small>{formatDate(d.date)}</small>
                  <span className="visually-hidden">{formatRub(d.amount)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section className="card">
        <h2><Icon name="heart" />Последние пожертвования</h2>
        {report.recentDonations.length === 0 ? <p>Пока пусто.</p> : (
          <ul className="entries">
            {report.recentDonations.map(d => (
              <li key={d.id}>
                <div><b>{d.donorName}</b>{d.comment && <p>{d.comment}</p>}<small>{formatDate(d.createdAt)}</small></div>
                <b>+{formatRub(d.amount)}</b>
              </li>
            ))}
          </ul>
        )}
      </section>

      {adding && <ExpenseDialog onSaved={saved} onClose={() => setAdding(false)} />}
    </>
  )
}
