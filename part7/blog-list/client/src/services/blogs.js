import axios from 'axios'
const baseUrl = '/api/blogs'

let token = null

const setToken = (newToken) => {
  token = `Bearer ${newToken}`
}

const getAll = () => {
  const request = axios.get(baseUrl)
  return request.then((response) => response.data)
}

const getComments = (blogId) => {
  const request = axios.get(baseUrl + `/${blogId}/comments`)
  return request.then((response) => response.data)
}

const createBlog = async (blog) => {
  const config = {
    headers: { Authorization: token },
  }

  const { data: createdBlog } = await axios.post(baseUrl, blog, config)
  return createdBlog
}

const createComment = async (comment) => {
  const response = await axios.post(baseUrl + `/${comment.blogId}/comments`, {
    text: comment.text,
  })

  return response.data
}

const likeBlog = async (likeBlogId) => {
  const { data: blogWithUpdatedLikes } = await axios.patch(
    `${baseUrl}/like/${likeBlogId}`,
  )
  return blogWithUpdatedLikes
}

const removeBlog = async (removeBlogId) => {
  const config = {
    headers: { Authorization: token },
  }
  const { data: deletedBlog } = await axios.delete(
    `${baseUrl}/${removeBlogId}`,
    config,
  )
  return deletedBlog
}

export default {
  getAll,
  getComments,
  setToken,
  createBlog,
  removeBlog,
  likeBlog,
  createComment,
}
