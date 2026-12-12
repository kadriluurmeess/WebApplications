<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import PostCard from './components/PostCard.vue'
import { ref } from 'vue'

// Ülesanne 4.1: võtame postituste andmed Vuex store'ist.
// computed tagab, et postituste muutumisel uuendatakse ka vaadet.
const store = useStore()
const posts = computed(() => store.state.posts)
const logoutError = ref('')

async function logout() {
  logoutError.value = ''

  try {
    const response = await fetch('/api/logout', { method: 'POST' })

    if (!response.ok) {
      logoutError.value = 'Could not log out. Please try again.'
      return
    }

    window.location.assign('/login')
  } catch {
    logoutError.value = 'Could not connect to the server.'
  }
}
</script>

<template>
  <button type="button" @click="logout">Logout</button>
<p v-if="logoutError" role="alert">{{ logoutError }}</p>
  <!-- Ülesanne 1: avaleht, kus kuvatakse vähemalt 10 postitust. -->
  <main class="feed">
    <h1>Posts</h1>

    <!-- Ülesanne 4.3: nupp, mis nullib kõigi postituste meeldimised. -->
    <button type="button" @click="store.commit('resetLikes')">
      Reset likes
    </button>
    
    <!-- Ülesanne 4.1: kuvame iga postituse eraldi PostCard komponendina. -->
    <PostCard
      v-for="post in posts"
      :key="post.id"
      :post-id="post.id"
    />
  </main>
</template>