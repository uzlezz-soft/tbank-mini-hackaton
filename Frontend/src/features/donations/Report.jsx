import { useEffect, useState } from 'react'
import Icon from '../../shared/Icon.jsx'
import { plural } from '../../shared/pets.js'
import { fetchReport } from './api.js'
import ExpenseDialog from './ExpenseDialog.jsx'
import { barShares, categoryLabels, formatDate, formatRub } from './report.js'
import './report.css'

const lastDays = 14

export default function Report({ user, onDonate }) {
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
      <h1>Честный отчёт</h1>
      {user
        ? <button className="outline" onClick={() => setAdding(true)}><Icon name="plus" />Добавить расход</button>
        : <button className="primary" onClick={onDonate}><Icon name="give" />Пожертвовать</button>}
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
      <div className="stats">
        <section className="card"><small>Собрано</small><b>{formatRub(report.raised)}</b><span>{report.donationsCount} {plural(report.donationsCount, 'пожертвование', 'пожертвования', 'пожертвований')}</span></section>
        <section className="card"><small>Потрачено</small><b>{formatRub(report.spent)}</b><span>на корм, лечение и другое</span></section>
        <section className="card">
          <small>Остаток</small>
          <b className={report.balance < 0 ? 'negative' : ''}>{formatRub(report.balance)}</b>
          <span>{report.balance < 0 ? 'потратили больше, чем собрали' : 'ждёт следующих трат'}</span>
        </section>
      </div>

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
            <ol className="columns" aria-label="Сумма пожертвований по дням">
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

      <div className="report-columns">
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

        <section className="card">
          <h2><Icon name="check" />Расходы</h2>
          {report.expenses.length === 0 ? <p>Расходов пока нет.</p> : (
            <ul className="entries">
              {report.expenses.map(e => (
                <li key={e.id}>
                  <div><b>{categoryLabels[e.category]}</b><p>{e.description}</p><small>{formatDate(e.spentAt)}</small></div>
                  <b>−{formatRub(e.amount)}</b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {adding && <ExpenseDialog onSaved={saved} onClose={() => setAdding(false)} />}
    </>
  )
}
