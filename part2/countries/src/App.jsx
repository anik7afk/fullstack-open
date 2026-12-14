import { useState, useEffect } from 'react'
import countryService from './services/countries'
import Results from './components/Results'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    countryService
      .getAll()
      .then(data => setCountries(data))
      .catch(() => setLoadError('Could not load the country data'))
  }, [])

  const search = query.trim().toLowerCase()
  const exactMatch = countries.find(c => c.name.common.toLowerCase() === search)
  const matches = exactMatch
    ? [exactMatch]
    : countries.filter(c => c.name.common.toLowerCase().includes(search))

  return (
    <div>
      <label>
        find countries <input value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      {loadError && <p className="error">{loadError}</p>}
      <Results query={query} countries={matches} onShow={c => setQuery(c.name.common)} />
    </div>
  )
}

export default App
