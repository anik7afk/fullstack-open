const loginWith = async (page, username, password) => {
  await page.goto('/login')
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, blog) => {
  await page.getByRole('link', { name: 'new blog' }).click()
  await page.getByLabel('title').fill(blog.title)
  await page.getByLabel('author').fill(blog.author)
  await page.getByLabel('url').fill(blog.url)
  await page.getByRole('button', { name: 'create' }).click()
  await page.locator('.blog').getByRole('link', { name: blog.title }).waitFor()
}

const likeTimes = async (page, title, times) => {
  await page.getByRole('link', { name: title }).click()
  const likes = await page.getByText(/^likes \d+$/).textContent()
  const start = Number(likes.replace('likes ', ''))
  for (let i = 1; i <= times; i++) {
    await page.getByRole('button', { name: 'like' }).click()
    await page.getByText(`likes ${start + i}`).waitFor()
  }
  await page.getByRole('link', { name: 'blogs' }).click()
}

module.exports = { loginWith, createBlog, likeTimes }
