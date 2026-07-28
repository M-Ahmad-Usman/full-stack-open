import { useEffect } from 'react'
import {
  CardContent,
  Link,
  Stack,
  Button,
  Card,
  Typography,
} from '@mui/material'
import { useMatch, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'

import {
  likeBlog,
  removeBlog,
  initializeBlogComments,
} from '../reducers/blogReducer'

const Blog = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')

  const blog = useSelector((state) =>
    state.blogs.find((blog) => blog.id === match.params.id),
  )

  const loggedInUser = useSelector((state) => state.loggedInUser)

  useEffect(() => {
    if (blog?.id) dispatch(initializeBlogComments(match.params.id))
  }, [blog?.id])

  function removeBlogHandler(blogToDelete) {
    const confirmDelete = confirm(
      `Remove blog ${blogToDelete.title} by ${blogToDelete.author}`,
    )

    if (!confirmDelete) return

    dispatch(removeBlog(blogToDelete.id))
    navigate('/')
  }

  if (!blog) return <div>Blog not found</div>

  const isUserLoggedIn = !!loggedInUser.username

  return (
    <>
      <Card variant="elevation" sx={{ maxWidth: '300px', margin: '16px 0px' }}>
        <CardContent>
          <Stack>
            <Typography
              variant="h1"
              sx={{ fontSize: '1.5rem', margin: '8px 0px' }}
            >
              {blog.title}
            </Typography>
            <Typography>by {blog.author}</Typography>
            <Typography component={Link}>{blog.url}</Typography>
            <Typography sx={{ color: 'text.secondary' }}>
              Added by {blog.user.username}
            </Typography>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            sx={{ marginTop: '12px', alignItems: 'center' }}
          >
            <Typography>{blog.likes} likes</Typography>
            {/* Show like button to authenticated users */}
            {isUserLoggedIn && (
              <Button
                variant="outlined"
                onClick={() => dispatch(likeBlog(blog.id))}
              >
                Like
              </Button>
            )}
            {/* Show remove button to blog owners */}
            {isUserLoggedIn && loggedInUser.username === blog.user.username && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => removeBlogHandler(blog)}
              >
                Remove
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>

      <h2>Comments</h2>
      <ul>
        {blog.comments &&
          blog.comments.map((comment) => (
            <li key={comment.id}>{comment.text}</li>
          ))}
      </ul>
    </>
  )
}

export default Blog
