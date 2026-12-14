const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog, likeTimes } = require('./helper')

const blog = {
  title: 'Notes from Kotlin meetup in Lahti',
  author: 'Aino Korhonen',
  url: 'https://example.fi/kotlin-lahti'
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: { name: 'Liisa Saarinen', username: 'lsaarinen', password: 'salasana' }
    })
    await request.post('/api/users', {
      data: { name: 'Mikko Virtanen', username: 'mvirtanen', password: 'salasana2' }
    })

    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await page.getByRole('link', { name: 'login' }).click()

    await expect(page.getByText('Log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'lsaarinen', 'salasana')

      await expect(page.getByText('Liisa Saarinen logged in').first()).toBeVisible()
      await expect(page).toHaveURL('/')
      await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'lsaarinen', 'wrong')

      await expect(page.getByText('wrong username or password')).toBeVisible()
      await expect(page.getByText('Liisa Saarinen logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'lsaarinen', 'salasana')
      await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, blog)

      await expect(page).toHaveURL('/')
      await expect(page.locator('.blog').getByRole('link', { name: blog.title })).toBeVisible()
      await expect(page.getByText(`a new blog ${blog.title} by ${blog.author} added`)).toBeVisible()
    })

    describe('and a blog exists', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, blog)
      })

      test('it can be liked', async ({ page }) => {
        await page.getByRole('link', { name: blog.title }).click()
        await expect(page.getByText('likes 0')).toBeVisible()

        await page.getByRole('button', { name: 'like' }).click()
        await expect(page.getByText('likes 1')).toBeVisible()
        await expect(page.getByText('added by Liisa Saarinen')).toBeVisible()
      })

      test('the user who added it can delete it', async ({ page }) => {
        await page.getByRole('link', { name: blog.title }).click()

        page.once('dialog', dialog => dialog.accept())
        await page.getByRole('button', { name: 'remove' }).click()

        await expect(page).toHaveURL('/')
        await expect(page.locator('.blog').getByRole('link', { name: blog.title })).toHaveCount(0)
      })

      test('only the user who added it sees the remove button', async ({ page }) => {
        await page.getByRole('link', { name: blog.title }).click()
        await expect(page.getByRole('button', { name: 'remove' })).toBeVisible()

        await page.getByRole('button', { name: 'logout' }).click()
        await loginWith(page, 'mvirtanen', 'salasana2')
        await page.getByRole('link', { name: blog.title }).click()

        await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'remove' })).toHaveCount(0)
      })

      test('a visitor sees the blog but cannot like it', async ({ page }) => {
        await page.getByRole('button', { name: 'logout' }).click()
        await page.getByRole('link', { name: blog.title }).click()

        await expect(page.getByText('likes 0')).toBeVisible()
        await expect(page.getByRole('button', { name: 'like' })).toHaveCount(0)
      })
    })

    test('blogs are ordered by likes, most liked first', async ({ page }) => {
      const titles = ['first blog', 'second blog', 'third blog']
      for (const title of titles) {
        await createBlog(page, { title, author: 'Aino Korhonen', url: `https://example.fi/${title.replace(' ', '-')}` })
      }

      await likeTimes(page, 'second blog', 2)
      await likeTimes(page, 'third blog', 1)

      await expect(page.locator('.blog a')).toHaveText(['second blog', 'third blog', 'first blog'])

      await likeTimes(page, 'first blog', 3)
      await expect(page.locator('.blog a')).toHaveText(['first blog', 'second blog', 'third blog'])
    })
  })
})
