import { useState, useEffect } from 'react'
import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import Notification from './components/Notification'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 5000)
  }

  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => setPersons(initialPersons))
      .catch(() => notify('Could not load the phonebook from the server', 'error'))
  }, [])

  const resetForm = () => {
    setNewName('')
    setNewNumber('')
  }

  const updateNumber = existing => {
    const ok = window.confirm(
      `${existing.name} is already added to phonebook, replace the old number with a new one?`
    )
    if (!ok) return

    personService
      .update(existing.id, { ...existing, number: newNumber })
      .then(returnedPerson => {
        setPersons(persons.map(p => (p.id === existing.id ? returnedPerson : p)))
        resetForm()
        notify(`Changed number of ${returnedPerson.name}`)
      })
      .catch(error => {
        if (error.response?.status === 404) {
          setPersons(persons.filter(p => p.id !== existing.id))
          notify(`Information of ${existing.name} has already been removed from server`, 'error')
        } else {
          notify(error.response?.data?.error || `Could not update ${existing.name}`, 'error')
        }
      })
  }

  const addPerson = event => {
    event.preventDefault()
    const name = newName.trim()
    if (name === '') return

    const existing = persons.find(p => p.name.toLowerCase() === name.toLowerCase())
    if (existing) {
      updateNumber(existing)
      return
    }

    personService
      .create({ name, number: newNumber })
      .then(returnedPerson => {
        setPersons(persons.concat(returnedPerson))
        resetForm()
        notify(`Added ${returnedPerson.name}`)
      })
      .catch(error =>
        notify(error.response?.data?.error || `Could not add ${name}`, 'error')
      )
  }

  const deletePerson = person => {
    if (!window.confirm(`Delete ${person.name}?`)) return

    personService
      .remove(person.id)
      .then(() => notify(`Deleted ${person.name}`))
      .catch(() =>
        notify(`Information of ${person.name} has already been removed from server`, 'error')
      )
      .finally(() => setPersons(persons.filter(p => p.id !== person.id)))
  }

  const personsToShow = persons.filter(p =>
    p.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification notification={notification} />
      <Filter value={filter} onChange={e => setFilter(e.target.value)} />

      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        name={newName}
        onNameChange={e => setNewName(e.target.value)}
        number={newNumber}
        onNumberChange={e => setNewNumber(e.target.value)}
      />

      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
