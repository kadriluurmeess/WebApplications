<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import PostCard from './components/PostCard.vue'

const store = useStore()
const posts = computed(() => store.state.posts)
</script>

<template>
  <main class="feed">
    <h1>Posts</h1>

    <button type="button" @click="store.commit('resetLikes')">
      Reset likes
    </button>

    <PostCard
      v-for="post in posts"
      :key="post.id"
      :post-id="post.id"
    />
  </main>
</template>