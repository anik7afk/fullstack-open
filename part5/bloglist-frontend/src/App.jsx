import { useState, useEffect, useRef } from 'react'
import { Routes, Route, Navigate, useMatch, useNavigate } from 'react-router-dom'
import { Container } from '@mui/material'
import Blog from './components/Blog'
import BlogList from './components/BlogList'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import NavBar from './components/NavBar'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const STORAGE_KEY = 'loggedBlogappUser'

const readStoredUser = () => {
  const userJSON = window.localStorage.getItem(STORAGE_KEY)
  if (!userJSON) {
    return null
  }
  const storedUser = JSON.parse(userJSON)
  blogService.setToken(storedUser.token)
  return storedUser
}

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(readStoredUser)
  const [notification, setNotification] = useState(null)
  const notificationTimeout = useRef(null)
  const navigate = useNavigate()

  const match = useMatch('/blogs/:id')
  const blog = match ? blogs.find(b => b.id === match.params.id) : null

  useEffect(() => {
    blogService.getAll().then(blogs => setBlogs(blogs))
  }, [])

  const notify = (message, type = 'success') => {
    clearTimeout(notificationTimeout.current)
    setNotification({ message, type })
    notificationTimeout.current = setTimeout(() => setNotification(null), 5000)
  }

  const errorMessage = (error, fallback) =>
    error.response?.data?.error ?? fallback

  const handleLogin = async (credentials) => {
    try {
      const loggedUser = await loginService.login(credentials)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser))
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      notify(`${loggedUser.name} logged in`)
      navigate('/')
    } catch {
      notify('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const addBlog = async (newBlog) => {
    try {
      const created = await blogService.create(newBlog)
      setBlogs(blogs.concat(created))
      notify(`a new blog ${created.title} by ${created.author} added`)
      navigate('/')
    } catch (error) {
      notify(errorMessage(error, 'creating the blog failed'), 'error')
    }
  }

  // the backend replaces the whole blog, so the full object is sent with the user as an id
  const likeBlog = async (blog) => {
    try {
      const updated = await blogService.update(blog.id, {
        ...blog,
        likes: blog.likes + 1,
        user: blog.user?.id
      })
      setBlogs(blogs.map(b => (b.id === updated.id ? updated : b)))
    } catch (error) {
      notify(errorMessage(error, 'liking the blog failed'), 'error')
    }
  }

  const removeBlog = async (blog) => {
    if (!window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) {
      return
    }
    try {
      await blogService.remove(blog.id)
      setBlogs(blogs.filter(b => b.id !== blog.id))
      notify(`removed ${blog.title} by ${blog.author}`)
      navigate('/')
    } catch (error) {
      notify(errorMessage(error, 'removing the blog failed'), 'error')
    }
  }

  return (
    <>
      <NavBar user={user} onLogout={handleLogout} />
      <Container>
        <Notification notification={notification} />
        <Routes>
          <Route path="/" element={<BlogList blogs={blogs} />} />
          <Route
            path="/blogs/:id"
            element={
              <Blog
                blog={blog}
                user={user}
                onLike={likeBlog}
                onRemove={removeBlog}
              />
            }
          />
          <Route
            path="/create"
            element={
              user ? <BlogForm createBlog={addBlog} /> : <Navigate replace to="/login" />
            }
          />
          <Route
            path="/login"
            element={user ? <Navigate replace to="/" /> : <LoginForm onLogin={handleLogin} />}
          />
        </Routes>
      </Container>
    </>
  )
}

export default App
