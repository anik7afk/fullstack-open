const Person = ({ person, onDelete }) => (
  <li className="person">
    {person.name} {person.number}{' '}
    <button onClick={onDelete}>delete</button>
  </li>
)

const Persons = ({ persons, onDelete }) => (
  <ul className="persons">
    {persons.map(person => (
      <Person key={person.id} person={person} onDelete={() => onDelete(person)} />
    ))}
  </ul>
)

export default Persons
