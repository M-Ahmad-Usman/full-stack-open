import { useEffect } from 'react'
import {
  Card,
  CardContent,
  Stack,
  Button,
  Typography,
  TextField,
  Box,
  Link as MuiLink,
} from '@mui/material'
import { useMatch, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'

import {
  likeBlog,
  removeBlog,
  initializeBlogComments,
  addComment,
} from '../reducers/blogReducer'
import useField from '../hooks/useField'
import { getInputFields } from '../hooks/useField'

const Blog = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const commentField = useField('Add Comment')

  const match = useMatch('/blogs/:id')

  const blog = useSelector((state) =>
    state.blogs.find((blog) => blog.id === match.params.id),
  )

  const loggedInUser = useSelector((state) => state.loggedInUser)

  useEffect(() => {
    if (blog?.id) dispatch(initializeBlogComments(match.params.id))
  }, [dispatch, match.params.id, blog?.id])

  function removeBlogHandler(blogToDelete) {
    const confirmDelete = confirm(
      `Remove blog ${blogToDelete.title} by ${blogToDelete.author}`,
    )

    if (!confirmDelete) return

    dispatch(removeBlog(blogToDelete.id))
    navigate('/')
  }

  if (!blog) return <Typography color="text.secondary">Blog not found.</Typography>

  const isUserLoggedIn = !!loggedInUser.username

  return (
    <Box>
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 1 }}>
            {blog.title}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 1 }}>
            by {blog.author}
          </Typography>
          <MuiLink href={blog.url} target="_blank" rel="noreferrer" underline="hover">
            {blog.url}
          </MuiLink>
          <Typography sx={{ mt: 1 }}>
            {blog.likes} likes • added by {blog.user.username}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            {isUserLoggedIn && (
              <Button variant="contained" onClick={() => dispatch(likeBlog(blog.id))}>
                Like
              </Button>
            )}
            {isUserLoggedIn && loggedInUser.username === blog.user.username && (
              <Button variant="outlined" color="error" onClick={() => removeBlogHandler(blog)}>
                Remove
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Typography variant="h6" sx={{ mb: 1 }}>
        Comments
      </Typography>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const comment = { text: commentField.value.trim(), blogId: blog.id }
          dispatch(addComment(comment))
          commentField.reset()
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
          <TextField required {...getInputFields(commentField)} fullWidth />
          <Button type="submit" variant="contained">
            Add Comment
          </Button>
        </Stack>
      </form>

      {blog.comments && blog.comments.length > 0 ? (
        <Stack spacing={1}>
          {blog.comments.map((comment) => (
            <Typography key={comment.id} sx={{ p: 1, bgcolor: 'grey.100' }}>
              {comment.text}
            </Typography>
          ))}
        </Stack>
      ) : (
        <Typography color="text.secondary">No comments yet.</Typography>
      )}
    </Box>
  )
}

export default Blog
