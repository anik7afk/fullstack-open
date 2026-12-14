const dummy = () => 1

const totalLikes = (blogs) => blogs.reduce((sum, blog) => sum + blog.likes, 0)

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) return null
  return blogs.reduce((best, blog) => (blog.likes > best.likes ? blog : best))
}

// counts something per author, then returns the author with the biggest count
const topAuthor = (blogs, key, valueOf) => {
  if (blogs.length === 0) return null

  const counts = {}
  blogs.forEach((blog) => {
    counts[blog.author] = (counts[blog.author] || 0) + valueOf(blog)
  })

  const [author, value] = Object.entries(counts)
    .reduce((best, entry) => (entry[1] > best[1] ? entry : best))

  return { author, [key]: value }
}

const mostBlogs = (blogs) => topAuthor(blogs, 'blogs', () => 1)

const mostLikes = (blogs) => topAuthor(blogs, 'likes', (blog) => blog.likes)

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
