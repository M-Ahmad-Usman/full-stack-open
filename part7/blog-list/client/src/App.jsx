import { Routes, Route, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { Button, Container, AppBar, Toolbar, Box, Typography } from '@mui/material'
import { useDispatch, useSelector } from 'react-redux'

// Components
import Blog from './components/Blog'
import BlogList from './components/BlogList'
import User from './components/User'
import UserList from './components/UserList'
import LoginForm from './components/LoginForm'
import BlogForm from './components/BlogForm'
import Notification from './components/Notification'
import ErrorBoundary from './components/ErrorBoundary'

// Services
import blogService from './services/blogs'
import persistentUserService from './services/persistentUser'

// Actions
import { setLoggedInUser } from './reducers/loggedInUserReducer'

// Thunks
import { initializeBlogs } from './reducers/blogReducer'
import { logoutUser } from './reducers/loggedInUserReducer'

const App = () => {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(initializeBlogs())
  }, [dispatch])

  useEffect(() => {
    const user = persistentUserService.getUser()
    if (user.username !== undefined) {
      dispatch(setLoggedInUser({ loggedInUser: user }))
      blogService.setToken(user.accessToken)
    }
  }, [dispatch])

  const loggedInUser = useSelector((state) => state.loggedInUser)
  const isUserLoggedIn = loggedInUser.username ? true : false
  return (
    <Container maxWidth="md" sx={{ pb: 4 }}>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          mb: 2,
          borderRadius: 2,
          background: 'linear-gradient(90deg, #2563eb 0%, #3b82f6 100%)',
          boxShadow: '0 8px 24px rgba(37, 99, 235, 0.2)',
        }}
      >
        <Toolbar sx={{ px: 2, gap: 1 }}>
          <Button component={Link} to="/" color="inherit" sx={{ color: 'white', fontWeight: 700 }}>
            Blog App
          </Button>
          <Box sx={{ flexGrow: 1 }} />
          <Button component={Link} to="/" color="inherit" sx={{ color: 'white' }}>
            blogs
          </Button>
          <Button component={Link} to="/users" color="inherit" sx={{ color: 'white' }}>
            users
          </Button>
          {isUserLoggedIn && (
            <Button component={Link} to="/create" color="inherit" sx={{ color: 'white' }}>
              new blog
            </Button>
          )}
          {isUserLoggedIn ? (
            <Button onClick={() => dispatch(logoutUser())} color="inherit" sx={{ color: 'white' }}>
              logout
            </Button>
          ) : (
            <Button component={Link} to="/login" color="inherit" sx={{ color: 'white' }}>
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      {isUserLoggedIn && (
        <Typography sx={{ mb: 2, color: 'text.secondary' }}>
          {loggedInUser.username} logged in
        </Typography>
      )}

      <Notification />

      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<BlogList />} />
          <Route path="/blogs/:id" element={<Blog />} />
          <Route
            path="/create"
            element={<BlogForm createBlog={blogService.create} />}
          />
          <Route path="/users" element={<UserList />} />
          <Route path="/users/:name" element={<User />} />
          <Route path="/login" element={<LoginForm />} />
          <Route
            path="*"
            element={
              <Typography sx={{ fontWeight: 700, fontSize: '2rem' }}>
                404 - Page not found
              </Typography>
            }
          />
        </Routes>
      </ErrorBoundary>
    </Container>
  )
}

export default App
