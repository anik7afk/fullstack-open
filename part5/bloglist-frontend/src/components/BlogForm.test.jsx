import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('<BlogForm /> calls createBlog with the right details', async () => {
  const createBlog = vi.fn()
  const user = userEvent.setup()

  render(<BlogForm createBlog={createBlog} />)

  await user.type(screen.getByLabelText('title'), 'Things I learned shipping Vite')
  await user.type(screen.getByLabelText('author'), 'Aino Korhonen')
  await user.type(screen.getByLabelText('url'), 'https://example.fi/vite-notes')
  await user.click(screen.getByRole('button', { name: 'create' }))

  expect(createBlog.mock.calls).toHaveLength(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'Things I learned shipping Vite',
    author: 'Aino Korhonen',
    url: 'https://example.fi/vite-notes'
  })
})
