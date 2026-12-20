import { useEffect, useState } from 'react'
import Account from './features/account/Account.jsx'
import { initials, shortName } from './features/account/account.js'
import { fetchMe } from './features/account/api.js'
import Catalog from './features/catalog/Catalog.jsx'
import FiltersDialog from './features/catalog/FiltersDialog.jsx'
import { noFilters } from './features/catalog/pets.js'
import DonateDialog from './features/donations/DonateDialog.jsx'
import Report from './features/donations/Report.jsx'
import MyPets from './features/my-pets/MyPets.jsx'
import { getJson } from './shared/api.js'
import Icon from './shared/Icon.jsx'

const tabs = [['heart', 'Подбор'], ['search', 'Поиск'], ['paw', 'Мои питомцы'], ['give', 'Отчёт'], ['user', 'Аккаунт']]
const [match, search, mine, report, account] = tabs.keys()

export default function App() {
  const [tab, setTab] = useState(match)
  const [user, setUser] = useState(null)
  const [shelters, setShelters] = useState([])
  const [filters, setFilters] = useState(noFilters)
  const [filtering, setFiltering] = useState(null)
  const [donating, setDonating] = useState(null)

  useEffect(() => {
    fetchMe().then(setUser, () => {})
    getJson('/api/shelters').then(setShelters, () => {})
  }, [])

  function go(next) {
    setTab(next)
    scrollTo(0, 0)
  }

  function applyFilters(next) {
    setFilters(next)
    setFiltering(null)
    if (tab > search) go(match)
  }

  function showReport() {
    setDonating(null)
    go(report)
  }

  const cities = [...new Set(shelters.map(s => s.city))].sort()
  const filtered = Object.values(filters).some(value => value.trim())

  return (
    <>
      <header className="topbar">
        <div className="bar">
          <button className="logo" onClick={() => go(match)}><Icon name="paw" />Лапки</button>
          <aside>
            <button onClick={() => setFiltering('city')}>
              <Icon name="pin" />{filters.city || 'Все города'}<Icon name="down" />
            </button>
            <button className="account" onClick={() => go(account)}>
              {user ? <><i className="avatar">{initials(user.name)}</i>{shortName(user.name)}</> : <><Icon name="user" />Войти</>}
            </button>
          </aside>
        </div>
      </header>

      <main>
        {tab <= search && (
          <Catalog view={tab === match ? 'match' : 'search'} filters={filters} filtered={filtered} user={user}
            onFilters={() => setFiltering('all')} onResetFilters={() => setFilters(noFilters)}
            onDonate={setDonating} onOpenMatch={() => go(match)} />
        )}
        {tab === mine && <MyPets user={user} shelters={shelters} onLogin={() => go(account)} />}
        {tab === report && <Report user={user} onDonate={() => setDonating({})} />}
        {tab === account && <Account user={user} onUser={setUser} />}
      </main>

      <nav className="tabs" aria-label="Разделы">
        {tabs.map(([icon, label], i) => (
          <button key={label} className={i === tab ? 'active' : ''} aria-current={i === tab ? 'page' : undefined} onClick={() => go(i)}>
            <Icon name={icon} />{label}
          </button>
        ))}
      </nav>

      {filtering && (
        <FiltersDialog cityOnly={filtering === 'city'} filters={filters} cities={cities}
          onApply={applyFilters} onClose={() => setFiltering(null)} />
      )}
      {donating && (
        <DonateDialog pet={donating.id ? donating : null} user={user} onShowReport={showReport} onClose={() => setDonating(null)} />
      )}
    </>
  )
}
