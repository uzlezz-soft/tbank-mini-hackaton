import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

function Forecast() {
  const [days, setDays] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/weatherforecast')
      .then(response => {
        if (!response.ok) throw new Error(response.statusText)
        return response.json()
      })
      .then(setDays)
      .catch(() => setError(true))
  }, [])

  return (
    <main>
      <small>WEATHER · SAMPLE DATA</small>
      <h1>Five-day forecast</h1>
      {error ? <p role="alert">Could not load the forecast. Refresh to retry.</p> :
        !days ? <p>Loading…</p> : (
          <ul>
            {days.map(day => (
              <li key={day.date}>
                <time dateTime={day.date}>{day.date}</time>
                <span>{day.summary}</span>
                <strong>{day.temperatureC}°C</strong>
              </li>
            ))}
          </ul>
        )}
    </main>
  )
}

createRoot(document.getElementById('root')).render(<Forecast />)