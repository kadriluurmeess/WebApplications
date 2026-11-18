import { createStore } from 'vuex'
import posts from '../posts.json'

export default createStore({
  state: {
    posts: posts.map(post => ({ ...post, likes: 0 })),
  },

  getters: {
    postById: state => id => state.posts.find(post => post.id === id),
  },

  mutations: {
    likePost(state, id) {
      const post = state.posts.find(post => post.id === id)
      if (post) {
        post.likes += 1
      }
    },

    resetLikes(state) {
      for (const post of state.posts) {
        post.likes = 0
      }
    },
  },
})