import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import {
  describeWeather,
  getForecast,
  searchLocations,
  type Forecast,
  type TemperatureUnit,
  type WeatherLocation,
} from './weather'
import './App.css'

const initialLocation: WeatherLocation = {
  name: 'Denver',
  admin1: 'Colorado',
  country: 'United States',
  latitude: 39.7392,
  longitude: -104.9903,
}

function WeatherIcon({
  code,
  size = 44,
  className = '',
}: {
  code: number
  size?: number
  className?: string
}) {
  const cloud = (
    <path d="M17 33h27a11 11 0 0 0 .4-22 15.5 15.5 0 0 0-29.7 3.4A9.3 9.3 0 0 0 17 33Z" />
  )

  if (code === 0) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <circle cx="28" cy="28" r="10" />
        <path d="M28 4v7m0 34v7M4 28h7m34 0h7M11 11l5 5m24 24 5 5m0-34-5 5m-24 24-5 5" />
      </svg>
    )
  }

  if (code === 1 || code === 2) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <path d="M21 5v5m-11 0 4 4m-9 7h6m20-6 4-4" />
        <circle cx="21" cy="21" r="9" />
        <path d="M17 42h25a9 9 0 0 0 .3-18 13 13 0 0 0-24.7 3A7.6 7.6 0 0 0 17 42Z" />
      </svg>
    )
  }

  if (code === 45 || code === 48) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <path d="M8 18h40M4 27h48M8 36h40M15 45h26" />
      </svg>
    )
  }

  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
        {cloud}
        <path d="m20 39-3 6m14-6-3 6m14-6-3 6" />
      </svg>
    )
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
        {cloud}
        <path d="M20 42v8m-3-4h6m11-4v8m-3-4h6m8-4v8m-3-4h6" />
      </svg>
    )
  }

  if (code === 95 || code === 96 || code === 99) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
        {cloud}
        <path d="m30 35-7 11h7l-3 8 11-13h-7l4-6" />
      </svg>
    )
  }

  return (
    <svg className={className} width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
      {cloud}
    </svg>
  )
}

function MetricIcon({ type }: { type: 'feels' | 'humidity' | 'wind' | 'uv' | 'sunrise' | 'sunset' }) {
  if (type === 'humidity') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5S5.8 10.2 5.8 14.8a6.2 6.2 0 1 0 12.4 0C18.2 10.2 12 3.5 12 3.5Z" /><path d="M9.2 15.4a2.8 2.8 0 0 0 2.8 2.8" /></svg>
  }
  if (type === 'wind') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h12.5a2.5 2.5 0 1 0-2.4-3.1M2 12h17a2.5 2.5 0 1 1-2.4 3.1M4 16h6.5" /></svg>
  }
  if (type === 'uv') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
  }
  if (type === 'sunrise') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h18M5 21h14M7 17a5 5 0 0 1 10 0M12 3v3m-7 0 2 2m12-2-2 2m-8 3 2 2m6-2-2 2" /></svg>
  }
  if (type === 'sunset') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h18M5 21h14M7 17a5 5 0 0 1 10 0M12 3v3m-7 0 2 2m12-2-2 2m-8 3 2 2m6-2-2 2" /></svg>
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3.5a8.5 8.5 0 1 0 6 14.5 9 9 0 0 1-6-14.5Z" /></svg>
}

function formatLocalDate(dateTime: string, options: Intl.DateTimeFormatOptions) {
  const date = new Date(`${dateTime.slice(0, 10)}T12:00:00Z`)
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(date)
}

function formatHour(dateTime: string) {
  const hour = Number(dateTime.slice(11, 13))
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  return `${displayHour} ${suffix}`
}

function formatClock(dateTime: string) {
  const hour = Number(dateTime.slice(11, 13))
  const minute = dateTime.slice(14, 16)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  return `${displayHour}:${minute} ${suffix}`
}

function App() {
  const [location, setLocation] = useState(initialLocation)
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [unit, setUnit] = useState<TemperatureUnit>('fahrenheit')
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<WeatherLocation[]>([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const weatherRequest = useRef(0)
  const searchRequest = useRef(0)

  const loadWeather = useCallback(async (nextLocation: WeatherLocation, nextUnit: TemperatureUnit) => {
    const requestId = ++weatherRequest.current
    try {
      const data = await getForecast(nextLocation, nextUnit)
      if (requestId !== weatherRequest.current) return
      setLocation(nextLocation)
      setForecast(data)
      setUnit(nextUnit)
    } catch (requestError) {
      if (requestId !== weatherRequest.current) return
      setError(requestError instanceof Error ? requestError.message : 'Something went wrong while loading weather.')
    } finally {
      if (requestId === weatherRequest.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const requestId = ++weatherRequest.current
    getForecast(initialLocation, 'fahrenheit')
      .then((data) => {
        if (requestId === weatherRequest.current) setForecast(data)
      })
      .catch((requestError: unknown) => {
        if (requestId === weatherRequest.current) {
          setError(requestError instanceof Error ? requestError.message : 'Something went wrong while loading weather.')
        }
      })
      .finally(() => {
        if (requestId === weatherRequest.current) setLoading(false)
      })
  }, [])

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const searchTerm = query.trim()
    if (searchTerm.length < 2) {
      setError('Enter a city name to search.')
      return
    }

    const requestId = ++searchRequest.current
    setSearching(true)
    setSearchResults([])
    setError('')
    try {
      const results = await searchLocations(searchTerm)
      if (requestId !== searchRequest.current) return
      if (results.length === 0) {
        setError(`No U.S. locations found for “${searchTerm}”. Try a city and state, like Portland, Oregon.`)
      } else if (results.length === 1) {
        setQuery('')
        setLoading(true)
        void loadWeather(results[0], unit)
      } else {
        setSearchResults(results)
      }
    } catch (searchError) {
      if (requestId !== searchRequest.current) return
      setError(searchError instanceof Error ? searchError.message : 'Location search failed. Please try again.')
    } finally {
      if (requestId === searchRequest.current) setSearching(false)
    }
  }

  function chooseLocation(nextLocation: WeatherLocation) {
    setSearchResults([])
    setQuery('')
    setLoading(true)
    setError('')
    void loadWeather(nextLocation, unit)
  }

  function useCurrentLocation() {
    setError('')
    setSearchResults([])
    if (!navigator.geolocation) {
      setError('Location services are not available in this browser.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false)
        const nextLocation: WeatherLocation = {
          name: 'Current location',
          admin1: 'From your device',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        setLoading(true)
        void loadWeather(nextLocation, unit)
      },
      (positionError) => {
        setLocating(false)
        setError(
          positionError.code === positionError.PERMISSION_DENIED
            ? 'Location access was denied. You can still search for a city.'
            : 'Could not get your location. Please try again or search for a city.',
        )
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    )
  }

  function changeUnit(nextUnit: TemperatureUnit) {
    if (unit === nextUnit) return
    setLoading(true)
    setError('')
    void loadWeather(location, nextUnit)
  }

  const current = forecast?.current
  const daily = forecast?.daily
  const hourly = forecast?.hourly
  const hourlyStart = hourly
    ? Math.max(0, hourly.time.findIndex((time) => time >= (current?.time ?? '')))
    : 0
  const locationName = location.admin1
    ? `${location.name}, ${location.admin1}`
    : location.name
  const temperatureSymbol = '°'

  return (
    <div className="app-shell">
      <div className="background-glow background-glow-one" aria-hidden="true" />
      <div className="background-glow background-glow-two" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="5.5" /><path d="M16 2.5v4m0 19v4m13.5-13.5h-4m-19 0h-4m23.1-9.6-2.8 2.8M9.2 22.8l-2.8 2.8m19.2 0-2.8-2.8M9.2 9.2 6.4 6.4" /></svg>
          </div>
          <span>daylight<span className="brand-dot">.</span></span>
        </div>
        <div className="topbar-meta">
          <span className="data-credit">WEATHER DATA <strong>OPEN-METEO</strong></span>
          <div className="unit-toggle" role="group" aria-label="Temperature units">
            <button type="button" className={unit === 'fahrenheit' ? 'selected' : ''} aria-pressed={unit === 'fahrenheit'} onClick={() => changeUnit('fahrenheit')}>°F</button>
            <button type="button" className={unit === 'celsius' ? 'selected' : ''} aria-pressed={unit === 'celsius'} onClick={() => changeUnit('celsius')}>°C</button>
          </div>
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-row">
          <div className="welcome-copy">
            <p className="eyebrow"><span className="eyebrow-mark" /> YOUR PERSONAL FORECAST</p>
            <h1>A little closer<br />to the sky.</h1>
            <p className="welcome-subtitle">A clear view of what the day has in store.</p>
          </div>

          <div className="search-column">
            <form className="search-bar" onSubmit={handleSearch} role="search">
              <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setSearchResults([])
                  setError('')
                }}
                placeholder="Search a U.S. city or city, state"
                aria-label="Search a U.S. city or city and state"
              />
              <button className="search-submit" type="submit" disabled={searching || query.trim().length < 2}>
                {searching ? <span className="button-spinner" aria-label="Searching" /> : <span>Search</span>}
              </button>
              <button className="geo-button" type="button" onClick={useCurrentLocation} disabled={locating} aria-label="Use my current location" title="Use my current location">
                {locating ? <span className="button-spinner" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="2" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2" /></svg>}
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="search-results" role="listbox" aria-label="Matching locations">
                <p className="results-label">CHOOSE A LOCATION</p>
                {searchResults.map((result) => (
                  <button
                    className="result-option"
                    key={result.id ?? `${result.latitude}-${result.longitude}`}
                    type="button"
                    role="option"
                    aria-selected="false"
                    onClick={() => chooseLocation(result)}
                  >
                    <span className="result-pin" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M16 8.2c0 4.4-6 9.2-6 9.2S4 12.6 4 8.2a6 6 0 1 1 12 0Z" /><circle cx="10" cy="8" r="2" /></svg></span>
                    <span className="result-name">{result.name}</span>
                    <span className="result-region">{[result.admin1, result.country].filter(Boolean).join(', ')}</span>
                    <span className="result-arrow" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {error && <div className="error-message" role="alert"><span className="error-icon">!</span>{error}</div>}

        {!forecast && loading ? (
          <div className="loading-card" role="status"><span className="loading-orb" /><p>Finding the forecast for {locationName}...</p></div>
        ) : forecast && current && daily && hourly ? (
          <div className="weather-content" aria-busy={loading}>
            <section className="current-card">
              <div className="current-card-top">
                <div className="current-copy">
                  <div className="location-line">
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 8.2c0 4.4-6 9.2-6 9.2S4 12.6 4 8.2a6 6 0 1 1 12 0Z" /><circle cx="10" cy="8" r="2" /></svg>
                    <span>{locationName}</span>
                    {loading && <span className="refresh-indicator"><span /> UPDATING</span>}
                  </div>
                  <p className="current-date">{formatLocalDate(current.time, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                  <div className="current-reading">
                    <span className="current-temperature">{Math.round(current.temperature_2m)}<sup>{temperatureSymbol}</sup></span>
                    <div className="current-description">
                      <span>{describeWeather(current.weather_code)}</span>
                      <p>H:{Math.round(daily.temperature_2m_max[0])}° <span>/</span> L:{Math.round(daily.temperature_2m_min[0])}°</p>
                    </div>
                  </div>
                </div>
                <div className="current-art">
                  <div className="art-halo" />
                  <WeatherIcon code={current.weather_code} size={188} className="hero-weather-icon" />
                  <div className="art-caption"><span className="live-dot" /> LIVE CONDITIONS</div>
                </div>
              </div>

              <div className="current-details">
                <div className="detail-item">
                  <MetricIcon type="feels" />
                  <div><p>FEELS LIKE</p><span>{Math.round(current.apparent_temperature)}°</span></div>
                </div>
                <div className="detail-item">
                  <MetricIcon type="humidity" />
                  <div><p>HUMIDITY</p><span>{current.relative_humidity_2m}<small>%</small></span></div>
                </div>
                <div className="detail-item">
                  <MetricIcon type="wind" />
                  <div><p>WIND</p><span>{Math.round(current.wind_speed_10m)}<small> mph</small></span></div>
                </div>
                <div className="detail-item">
                  <MetricIcon type="uv" />
                  <div><p>UV INDEX</p><span>{Math.round(current.uv_index)}<small> of 11</small></span></div>
                </div>
                <div className="detail-item">
                  <MetricIcon type="sunrise" />
                  <div><p>SUNRISE</p><span>{formatClock(daily.sunrise[0])}</span></div>
                </div>
                <div className="detail-item">
                  <MetricIcon type="sunset" />
                  <div><p>SUNSET</p><span>{formatClock(daily.sunset[0])}</span></div>
                </div>
              </div>
            </section>

            <div className="forecast-grid">
              <section className="panel hourly-panel">
                <div className="panel-heading">
                  <div><p className="panel-kicker">THE NEXT FEW HOURS</p><h2>Hourly forecast</h2></div>
                  <span className="panel-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></svg></span>
                </div>
                <div className="hourly-scroll">
                  <div className="hourly-list">
                    {hourly.time.slice(hourlyStart, hourlyStart + 8).map((time, index) => {
                      const dataIndex = hourlyStart + index
                      return (
                        <div className={`hour-item ${index === 0 ? 'hour-now' : ''}`} key={time}>
                          <span className="hour-label">{index === 0 ? 'Now' : formatHour(time)}</span>
                          <WeatherIcon code={hourly.weather_code[dataIndex]} size={35} className="hour-icon" />
                          <span className="hour-temp">{Math.round(hourly.temperature_2m[dataIndex])}°</span>
                          <span className="hour-rain">{hourly.precipitation_probability[dataIndex] > 0 ? `${hourly.precipitation_probability[dataIndex]}%` : '—'}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="hourly-legend"><span>TIME</span><span>CHANCE OF RAIN</span></div>
              </section>

              <section className="panel week-panel">
                <div className="panel-heading">
                  <div><p className="panel-kicker">PLAN AHEAD</p><h2>7-day forecast</h2></div>
                  <span className="panel-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M8 3v4m8-4v4M4 9.5h16" /></svg></span>
                </div>
                <div className="week-list">
                  {daily.time.map((day, index) => {
                    const code = daily.weather_code[index]
                    return (
                      <div className="day-row" key={day}>
                        <span className="day-name">{index === 0 ? 'Today' : formatLocalDate(day, { weekday: 'short' })}</span>
                        <WeatherIcon code={code} size={34} className="day-icon" />
                        <span className="day-rain">{daily.precipitation_probability_max[index] > 0 ? `${daily.precipitation_probability_max[index]}%` : ''}</span>
                        <span className="day-low">{Math.round(daily.temperature_2m_min[index])}°</span>
                        <div className="temperature-range" aria-label={`Low ${Math.round(daily.temperature_2m_min[index])}, high ${Math.round(daily.temperature_2m_max[index])}`}>
                          <span style={{
                            left: `${Math.min(85, Math.max(0, (daily.temperature_2m_min[index] + 15) * 1.2))}%`,
                            width: `${Math.min(75, Math.max(15, (daily.temperature_2m_max[index] - daily.temperature_2m_min[index]) * 2.3))}%`,
                          }} />
                        </div>
                        <span className="day-high">{Math.round(daily.temperature_2m_max[index])}°</span>
                      </div>
                    )
                  })}
                </div>
                <p className="week-note">A little look at the days ahead.</p>
              </section>
            </div>

            <footer className="dashboard-footer">
              <span>Made for wherever the day takes you.</span>
              <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo <span aria-hidden="true">↗</span></a>
            </footer>
          </div>
        ) : null}
      </main>
    </div>
  )
}

export default App
