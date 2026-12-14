import axios from 'axios'

const apiKey = import.meta.env.VITE_SOME_KEY
const baseUrl = 'https://api.openweathermap.org/data/2.5/weather'

const hasKey = () => Boolean(apiKey)

const getForCity = (city, countryCode) =>
  axios
    .get(baseUrl, { params: { q: `${city},${countryCode}`, units: 'metric', appid: apiKey } })
    .then(response => response.data)

export default { hasKey, getForCity }
