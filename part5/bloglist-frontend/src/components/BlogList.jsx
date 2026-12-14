import { Link as RouterLink } from 'react-router-dom'
import {
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography
} from '@mui/material'

const BlogList = ({ blogs }) => {
  const sorted = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <>
      <Typography variant="h4" sx={{ my: 2 }}>
        blogs
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableBody>
            {sorted.map(blog => (
              <TableRow key={blog.id} className="blog">
                <TableCell>
                  <Link component={RouterLink} to={`/blogs/${blog.id}`}>
                    {blog.title}
                  </Link>
                </TableCell>
                <TableCell>{blog.author}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  )
}

export default BlogList
