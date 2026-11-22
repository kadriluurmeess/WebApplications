<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import PostCard from './components/PostCard.vue'

// Ülesanne 4.1: võtame postituste andmed Vuex store'ist.
// computed tagab, et postituste muutumisel uuendatakse ka vaadet.
const store = useStore()
const posts = computed(() => store.state.posts)
</script>

<template>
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