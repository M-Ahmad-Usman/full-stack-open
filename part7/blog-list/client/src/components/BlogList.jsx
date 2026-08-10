import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Box, Button, List, ListItem, ListItemButton, ListItemText, Typography } from '@mui/material'

const BlogList = () => {
  const blogs = useSelector((state) => state.blogs)
  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Blogs
      </Typography>
      {sortedBlogs.length === 0 ? (
        <Typography color="text.secondary">No blogs available.</Typography>
      ) : (
        <List sx={{ bgcolor: 'background.paper', p: 0 }}>
          {sortedBlogs.map((blog) => (
            <ListItem
              key={blog.id}
              divider
              disablePadding
              secondaryAction={
                <Button component={Link} to={`blogs/${blog.id}`} size="small">
                  view
                </Button>
              }
              sx={{
                mb: 1,
                borderRadius: 1,
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
                bgcolor: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <ListItemButton component={Link} to={`blogs/${blog.id}`} sx={{ cursor: 'pointer' }}>
                <ListItemText
                  primary={blog.title}
                  secondary={`${blog.author} • ${blog.likes} likes`}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  )
}

export default BlogList
