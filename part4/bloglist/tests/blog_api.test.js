const { test, describe, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

let token
let creator

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  creator = await helper.createUser('root')
  token = helper.tokenFor(creator)

  const blogs = await Blog.insertMany(
    helper.initialBlogs.map((blog) => ({ ...blog, user: creator._id }))
  )
  creator.blogs = blogs.map((blog) => blog._id)
  await creator.save()
})

describe('when there are some blogs saved', () => {
  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('the unique identifier is named id', async () => {
    const response = await api.get('/api/blogs')
    response.body.forEach((blog) => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    })
  })

  test('blogs include the creator info', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body[0].user.username, 'root')
    assert.strictEqual(response.body[0].user.passwordHash, undefined)
  })
})

describe('adding a new blog', () => {
  test('succeeds with a valid token and data', async () => {
    const newBlog = {
      title: 'Type wars',
      author: 'Robert C. Martin',
      url: 'http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html',
      likes: 2,
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

    const titles = blogsAtEnd.map((blog) => blog.title)
    assert.ok(titles.includes('Type wars'))

    assert.strictEqual(response.body.user.id, creator._id.toString())
    assert.strictEqual(response.body.user.username, 'root')
    const userAtEnd = await User.findById(creator._id)
    assert.ok(userAtEnd.blogs.map((id) => id.toString()).includes(response.body.id))
  })

  test('defaults likes to 0 when missing', async () => {
    const newBlog = {
      title: 'First class tests',
      author: 'Robert C. Martin',
      url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.html',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  test('fails with 400 if title is missing', async () => {
    const newBlog = { author: 'Nobody', url: 'http://example.com/no-title' }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with 400 if url is missing', async () => {
    const newBlog = { title: 'No url here', author: 'Nobody' }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with 401 if token is missing', async () => {
    const newBlog = {
      title: 'Sneaky blog',
      author: 'Anonymous',
      url: 'http://example.com/sneaky',
    }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with 401 if token is invalid', async () => {
    await api
      .post('/api/blogs')
      .set('Authorization', 'Bearer notarealtoken')
      .send({ title: 'x', url: 'http://example.com/x' })
      .expect(401)
  })
})

describe('deleting a blog', () => {
  test('succeeds with 204 when done by the creator', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length - 1)
    assert.ok(!blogsAtEnd.map((blog) => blog.id).includes(blogToDelete.id))
  })

  test('fails with 401 without a token', async () => {
    const blogsAtStart = await helper.blogsInDb()

    await api
      .delete(`/api/blogs/${blogsAtStart[0].id}`)
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with 403 when done by another user', async () => {
    const other = await helper.createUser('mluukkai')
    const blogsAtStart = await helper.blogsInDb()

    await api
      .delete(`/api/blogs/${blogsAtStart[0].id}`)
      .set('Authorization', `Bearer ${helper.tokenFor(other)}`)
      .expect(403)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with 400 if id is malformatted', async () => {
    await api
      .delete('/api/blogs/12345')
      .set('Authorization', `Bearer ${token}`)
      .expect(400)
  })
})

describe('updating a blog', () => {
  test('updates the likes', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToUpdate = blogsAtStart[0]

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ likes: blogToUpdate.likes + 1 })
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 1)
    assert.strictEqual(response.body.user.username, 'root')

    const blogsAtEnd = await helper.blogsInDb()
    const updated = blogsAtEnd.find((blog) => blog.id === blogToUpdate.id)
    assert.strictEqual(updated.likes, blogToUpdate.likes + 1)
  })

  test('fails with 404 if blog does not exist', async () => {
    const id = await helper.nonExistingId()

    await api
      .put(`/api/blogs/${id}`)
      .send({ likes: 10 })
      .expect(404)
  })
})

after(async () => {
  await mongoose.connection.close()
})
