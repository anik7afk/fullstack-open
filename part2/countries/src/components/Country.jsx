import Weather from './Weather'

const Country = ({ country }) => {
  const capital = country.capital?.[0]
  const languages = Object.values(country.languages ?? {})

  return (
    <div>
      <h2>{country.name.common}</h2>
      <p>capital {capital ?? 'none'}</p>
      <p>area {country.area}</p>

      <h3>languages</h3>
      <ul>
        {languages.map(language => (
          <li key={language}>{language}</li>
        ))}
      </ul>

      <img className="flag" src={country.flags.png} alt={country.flags.alt ?? `flag of ${country.name.common}`} />

      {capital && <Weather city={capital} countryCode={country.cca2} />}
    </div>
  )
}

export default Country
