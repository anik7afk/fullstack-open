import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BlogList from './BlogList'

describe('<BlogList />', () => {
  const blogs = [
    {
      id: 'a1',
      title: 'Hooks at a glance',
      author: 'Dan Abramov',
      url: 'https://react.dev/blog/hooks',
      likes: 2
    },
    {
      id: 'b2',
      title: 'Writing tests for React',
      author: 'Kent C. Dodds',
      url: 'https://kentcdodds.com/blog/write-tests',
      likes: 9
    }
  ]

  const renderList = () => render(
    <MemoryRouter>
      <BlogList blogs={blogs} />
    </MemoryRouter>
  )

  test('renders title and author but not url or likes', () => {
    renderList()

    expect(screen.getByText('Hooks at a glance')).toBeVisible()
    expect(screen.getByText('Dan Abramov')).toBeVisible()
    expect(screen.queryByText('https://react.dev/blog/hooks')).toBeNull()
    expect(screen.queryByText(/likes/)).toBeNull()
  })

  test('orders blogs by likes, most liked first', () => {
    renderList()

    const links = screen.getAllByRole('link')
    expect(links.map(link => link.textContent)).toEqual([
      'Writing tests for React',
      'Hooks at a glance'
    ])
  })
})
