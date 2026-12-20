import { useEffect, useState } from 'react'
import Account from './features/account/Account.jsx'
import Admin from './features/admin/Admin.jsx'
import { initials, shortName } from './features/account/account.js'
import { fetchMe } from './features/account/api.js'
import LoginDialog from './features/account/LoginDialog.jsx'
import Catalog from './features/catalog/Catalog.jsx'
import FiltersDialog from './features/catalog/FiltersDialog.jsx'
import { filtersFromQuery, filtersToQuery } from './features/catalog/pets.js'
import DonateDialog from './features/donations/DonateDialog.jsx'
import Report from './features/donations/Report.jsx'
import MyPets from './features/my-pets/MyPets.jsx'
import PetEditor from './features/my-pets/PetEditor.jsx'
import Responses from './features/responses/Responses.jsx'
import { getJson } from './shared/api.js'
import Icon from './shared/Icon.jsx'
import { navigate, parseRoute, useLocation } from './shared/router.js'

const guestTabs = [['match', '/', 'heart', 'Подбор'], ['search', '/search', 'search', 'Поиск']]
const volunteerTabs = [
  ['mine', '/my-pets', 'paw', 'Питомцы'],
  ['responses', '/responses', 'inbox', 'Отклики'],
  ['report', '/report', 'report', 'Отчётность'],
  ['account', '/account', 'user', 'Аккаунт'],
]
const volunteerPages = ['mine', 'editor', 'responses', 'account']

export default function App() {
  const place = useLocation()
  const { page, id } = parseRoute(place.pathname)
  const filters = filtersFromQuery(place.search)
  const [user, setUser] = useState(undefined)
  const [shelters, setShelters] = useState([])
  const [dialog, setDialog] = useState(null)

  useEffect(() => {
    fetchMe().then(setUser, () => setUser(null))
    getJson('/api/shelters').then(setShelters, () => {})
  }, [])

  const catalogPage = page === 'match' || page === 'search'
  const matchQuery = filtersToQuery({ ...filters, q: '' })
  const tabPath = path => (path === '/' ? `/${matchQuery}` : path === '/search' ? `/search${filtersToQuery(filters)}` : path)
  const activeTab = page === 'editor' ? 'mine' : page

  function setFilters(next, options) {
    const path = page === 'match' ? '/' : place.pathname
    navigate(path + filtersToQuery(page === 'match' ? { ...next, q: filters.q } : next), options)
  }

  function applyFilters(next) {
    setDialog(null)
    setFilters(next)
  }

  function signedIn(me) {
    setUser(me)
    setDialog(null)
    if (!volunteerPages.includes(page)) navigate('/my-pets')
  }

  function signedOut() {
    setUser(null)
    navigate('/')
  }

  function showReport() {
    setDialog(null)
    navigate('/report')
  }

  const cities = [...new Set(shelters.map(s => s.city))].sort()
  const tabs = user ? [...guestTabs, ...volunteerTabs] : guestTabs

  let content
  if (catalogPage) {
    content = (
      <Catalog view={page} filters={filters} currentId={id} user={user}
        onFilters={() => setDialog('filters')} onFiltersChange={setFilters}
        onSelect={(petId, options) => navigate(`/pets/${petId}${matchQuery}`, options)} />
    )
  } else if (page === 'report') {
    content = <Report user={user} />
  } else if (page === 'admin') {
    content = <Admin />
  } else if (page === 'notFound') {
    content = (
      <section className="card notice">
        Такой страницы нет.
        <button className="secondary" onClick={() => navigate('/')}>К питомцам</button>
      </section>
    )
  } else if (user === undefined) {
    content = <p className="status">Загружаем…</p>
  } else if (!user) {
    content = (
      <section className="card notice">
        Этот раздел для волонтёров. Войдите, чтобы добавлять питомцев и смотреть отклики.
        <button className="primary" onClick={() => setDialog('login')}>Войти</button>
      </section>
    )
  } else if (page === 'mine') {
    content = (
      <MyPets onAdd={() => navigate('/my-pets/new')} onEdit={petId => navigate(`/my-pets/${petId}/edit`)}
        onOpen={petId => navigate(`/pets/${petId}`)} onResponses={petId => navigate(`/responses?pet=${petId}`)} />
    )
  } else if (page === 'editor') {
    content = <PetEditor key={id ?? 'new'} id={id} shelters={shelters} onDone={() => navigate('/my-pets')} />
  } else if (page === 'responses') {
    content = (
      <Responses petId={new URLSearchParams(place.search).get('pet')}
        onPetChange={petId => navigate(`/responses${petId ? `?pet=${petId}` : ''}`)} />
    )
  } else {
    content = <Account user={user} onUser={setUser} onSignedOut={signedOut} />
  }

  return (
    <>
      <header className="topbar">
        <div className="bar">
          <button className="logo" onClick={() => navigate(`/${matchQuery}`)}><Icon name="paw" />Лапки</button>
          <div className="fund">
            <button className="primary" onClick={() => setDialog('donate')}><Icon name="give" />Пожертвовать</button>
            <button className={page === 'report' ? 'active' : ''} onClick={() => navigate('/report')}><Icon name="report" />Отчётность</button>
          </div>
          <aside>
            {catalogPage && (
              <button className="location" onClick={() => setDialog('city')}>
                <Icon name="pin" />{filters.city || 'Все города'}<Icon name="down" />
              </button>
            )}
            {user
              ? <button className="account" onClick={() => navigate('/account')}><i className="avatar">{initials(user.name)}</i>{shortName(user.name)}</button>
              : <button className="login" onClick={() => setDialog('login')}><Icon name="user" />Войти</button>}
          </aside>
        </div>
      </header>

      <nav className="rail" aria-label="Разделы">
        {tabs.map(([tab, path, icon, label]) => (
          <button key={tab} className={tab === activeTab ? 'active' : ''} aria-current={tab === activeTab ? 'page' : undefined}
            onClick={() => navigate(tabPath(path))}>
            <Icon name={icon} />{label}
          </button>
        ))}
      </nav>

      <main>{content}</main>

      {(dialog === 'filters' || dialog === 'city') && (
        <FiltersDialog cityOnly={dialog === 'city'} filters={filters} cities={cities} onApply={applyFilters} onClose={() => setDialog(null)} />
      )}
      {dialog === 'donate' && <DonateDialog user={user} onShowReport={showReport} onClose={() => setDialog(null)} />}
      {dialog === 'login' && <LoginDialog onUser={signedIn} onClose={() => setDialog(null)} />}
    </>
  )
}
