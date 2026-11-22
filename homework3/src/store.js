import { createStore } from 'vuex'
import posts from '../posts.json'

// Ülesanne 4.1: Vuex hoiab kõigi postituste andmeid ühes kohas.
export default createStore({
  state: {
    posts: posts.map(post => ({ ...post, likes: 0 })),
  },

  getters: {
    postById: state => id => state.posts.find(post => post.id === id),
  },

  mutations: {
    // Ülesanne 4.2: suurendab valitud postituse meeldimiste arvu.
    likePost(state, id) {
      const post = state.posts.find(post => post.id === id)
      if (post) {
        post.likes += 1
      }
    },

    // Ülesanne 4.3: nullib kõigi postituste meeldimiste arvu.
    resetLikes(state) {
      for (const post of state.posts) {
        post.likes = 0
      }
    },
  },
})