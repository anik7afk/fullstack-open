import {
  Button,
  Card,
  CardActions,
  CardContent,
  Link,
  Typography
} from '@mui/material'

const Blog = ({ blog, user, onLike, onRemove }) => {
  if (!blog) {
    return null
  }

  const isOwner = user && blog.user && blog.user.username === user.username

  return (
    <Card sx={{ mt: 4 }} className="blog-details">
      <CardContent>
        <Typography variant="h4">{blog.title}</Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          by {blog.author}
        </Typography>
        <Link href={blog.url}>{blog.url}</Link>
        <Typography sx={{ mt: 2 }}>likes {blog.likes}</Typography>
        {blog.user && (
          <Typography color="text.secondary">
            added by {blog.user.name}
          </Typography>
        )}
      </CardContent>
      {user && (
        <CardActions>
          <Button variant="contained" onClick={() => onLike(blog)}>
            like
          </Button>
          {isOwner && (
            <Button color="error" onClick={() => onRemove(blog)}>
              remove
            </Button>
          )}
        </CardActions>
      )}
    </Card>
  )
}

export default Blog
