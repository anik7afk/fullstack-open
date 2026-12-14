import Country from './Country'
import CountryList from './CountryList'

const Results = ({ query, countries, onShow }) => {
  if (query.trim() === '') return null
  if (countries.length > 10) return <p>Too many matches, specify another filter</p>
  if (countries.length === 0) return <p>No matches</p>
  if (countries.length === 1) return <Country country={countries[0]} />

  return <CountryList countries={countries} onShow={onShow} />
}

export default Results
