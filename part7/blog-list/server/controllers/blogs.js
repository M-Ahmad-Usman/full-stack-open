const blogRouter = require('express').Router()
const Blog = require('../models/blog')
const Comment = require('../models/comment')
const middleware = require('../utils/middleware')
const User = require('../models/user')

// Middlewares
const extractTokenPayload = middleware.extractTokenPayload
const verifyContentType = middleware.verifyContentType('application/json')

blogRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
  response.json(blogs)
})

blogRouter.post(
  '/',
  verifyContentType,
  extractTokenPayload,
  async (request, response) => {
    const { tokenPayload } = request
    const { title, author, url } = request.body

    if (!tokenPayload.userId)
      return response.status(401).json({ error: 'token invalid' })

    const error = { error: '' }

    // Validate types
    if (!title || typeof title !== 'string')
      error.error = 'title must be string. '
    if (!author || typeof author !== 'string')
      error.error += 'author must be string. '
    if (!url || typeof url !== 'string') error.error += 'url must be string.'

    if (error.error !== '') return response.status(400).json(error)

    const user = await User.findById(tokenPayload.userId)

    if (!user)
      return response.status(400).json({ error: 'userId missing or invalid' })

    const blog = new Blog({
      title,
      author,
      url,
      likes: request.body.likes || 0,
      user: user._id,
    })

    const savedBlog = await blog.save()
    user.blogs.push(savedBlog._id)
    await user.save()

    const populatedBlog = await savedBlog.populate('user', {
      username: 1,
      name: 1,
    })

    response.status(201).json(populatedBlog)
  },
)

blogRouter.get('/:id', async (request, response) => {
  const id = request.params.id

  const resultantBlog = await Blog.findOne({ _id: id })

  if (!resultantBlog)
    return response.status(404).json({
      error: 'No blog available',
    })

  response.json(resultantBlog)
})

blogRouter.delete('/:id', extractTokenPayload, async (request, response) => {
  const id = request.params.id
  const { tokenPayload } = request

  if (!tokenPayload.userId)
    return response.status(401).json({ error: 'token invalid' })

  const blog = await Blog.findOne({ _id: id })

  if (!blog) return response.status(404).json({ error: 'No blog available' })

  if (blog.user.toString() !== tokenPayload.userId)
    return response
      .status(403)
      .json({ error: `You're not authorized to delete this blog` })

  await blog.deleteOne()

  response.status(204).end()
})

blogRouter.put(
  '/:id',
  verifyContentType,
  extractTokenPayload,
  async (request, response) => {
    const id = request.params.id
    const { tokenPayload } = request

    if (!tokenPayload.userId)
      return response.status(401).json({ error: 'token invalid' })

    const { title, author, url } = request.body

    // Check if at least one field is provided
    if (!title && !author && !url) {
      return response
        .status(400)
        .json({ error: 'At least one field is required for update' })
    }

    // Collect all validation errors
    const errors = []
    if (title && typeof title !== 'string')
      errors.push('title must be a string')
    if (author && typeof author !== 'string')
      errors.push('author must be a string')
    if (url && typeof url !== 'string') errors.push('url must be a string')

    if (errors.length > 0)
      return response.status(400).json({ error: errors.join('. ') })

    const blog = await Blog.findById(id)

    if (!blog)
      return response
        .status(404)
        .json({ error: 'No blog available with given id' })

    if (blog.user.toString() !== tokenPayload.userId)
      return response
        .status(403)
        .json({ error: `You're not authorized to delete this blog` })

    blog.title = title.trim() ?? blog.title
    blog.author = author.trim() ?? blog.author
    blog.url = url.trim() ?? blog.url

    await blog.save()

    response.json(blog)
  },
)

blogRouter.patch('/like/:id', async (request, response) => {
  const blogId = request.params.id

  const blog = await Blog.findById(blogId)
  if (!blog)
    return response
      .status(404)
      .json({ error: 'no blog available with given id' })

  blog.likes++
  await blog.save()
  return response.status(200).json(blog)
})

blogRouter.post(
  '/:id/comments',
  verifyContentType,
  async (request, response) => {
    const { text } = request.body
    const blogId = request.params.id

    if (text.trim() === '')
      return response.status(400).json({ error: 'A comment cannot be empty' })

    const comment = new Comment({ text, blogId })
    const savedComment = await comment.save()

    return response.status(201).json(savedComment)
  }
)

blogRouter.get('/:id/comments', async (request, response) => {
  const blogId = request.params.id
  const comments = await Comment.find({ blogId })

  return response.status(200).json(comments)
})

module.exports = blogRouter
