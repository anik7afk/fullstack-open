import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    id: '6851f2a1c4b9d01a2b3c4d5e',
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
    likes: 5,
    user: { id: '6851f2a1c4b9d01a2b3c4d01', username: 'lsaarinen', name: 'Liisa Saarinen' }
  }

  const creator = { username: 'lsaarinen', name: 'Liisa Saarinen' }
  const otherUser = { username: 'mvirtanen', name: 'Mikko Virtanen' }

  test('shows the blog and its likes but no buttons to a visitor', () => {
    render(<Blog blog={blog} user={null} onLike={vi.fn()} onRemove={vi.fn()} />)

    expect(screen.getByText(blog.title)).toBeVisible()
    expect(screen.getByText(`by ${blog.author}`)).toBeVisible()
    expect(screen.getByText(blog.url)).toBeVisible()
    expect(screen.getByText('likes 5')).toBeVisible()
    expect(screen.queryByRole('button')).toBeNull()
  })

  test('shows only the like button to a logged-in user who did not add the blog', () => {
    render(<Blog blog={blog} user={otherUser} onLike={vi.fn()} onRemove={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'like' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('shows the like and remove buttons to the user who added the blog', () => {
    render(<Blog blog={blog} user={creator} onLike={vi.fn()} onRemove={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'like' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'remove' })).toBeVisible()
  })

  test('calls the like handler twice when like is clicked twice', async () => {
    const onLike = vi.fn()
    render(<Blog blog={blog} user={otherUser} onLike={onLike} onRemove={vi.fn()} />)

    const user = userEvent.setup()
    const likeButton = screen.getByRole('button', { name: 'like' })
    await user.click(likeButton)
    await user.click(likeButton)

    expect(onLike.mock.calls).toHaveLength(2)
  })
})
