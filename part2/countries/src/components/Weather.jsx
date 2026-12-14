import { useState, useEffect } from 'react'
import weatherService from '../services/weather'

const Weather = ({ city, countryCode }) => {
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!weatherService.hasKey()) return

    setWeather(null)
    setError(null)
    weatherService
      .getForCity(city, countryCode)
      .then(data => setWeather(data))
      .catch(() => setError(`Could not load the weather for ${city}`))
  }, [city, countryCode])

  if (!weatherService.hasKey()) {
    return <p className="muted">Weather is unavailable: set VITE_SOME_KEY in .env to show it.</p>
  }
  if (error) return <p className="muted">{error}</p>
  if (!weather) return <p className="muted">Loading weather...</p>

  const icon = weather.weather[0]

  return (
    <div>
      <h3>Weather in {city}</h3>
      <p>temperature {weather.main.temp} Celsius</p>
      <img
        src={`https://openweathermap.org/img/wn/${icon.icon}@2x.png`}
        alt={icon.description}
      />
      <p>wind {weather.wind.speed} m/s</p>
    </div>
  )
}

export default Weather
