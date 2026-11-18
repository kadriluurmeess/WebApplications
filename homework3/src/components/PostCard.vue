<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'

const props = defineProps({
  postId: { type: Number, required: true },
})

const store = useStore()
const post = computed(() => store.getters.postById(props.postId))

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
</script>

<template>
  <article class="post-card">
    <div class="post-header">
      <span>👤 {{ post.author }}</span>
      <time class="post-date" :datetime="post.createdAt">
        {{ formatDate(post.createdAt) }}
      </time>
    </div>

    <img
      v-if="post.image"
      class="post-image"
      :src="post.image"
      :alt="post.imageAlt"
    >

    <p class="post-caption">{{ post.text }}</p>

    <div>
      <button
        class="like-btn"
        type="button"
        aria-label="Like post"
        @click="store.commit('likePost', postId)"
      >👍</button>
      <span> {{ post.likes }}</span>
    </div>
  </article>
</template>

<style scoped>
.post-image {
  max-width: 100%;
  max-height: 320px;
  object-fit: cover;
}
</style>