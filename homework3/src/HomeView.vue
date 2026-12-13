//lisab andmebaasi postitused
<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const posts = ref([])
const loading = ref(true)
const loadError = ref('')
const logoutError = ref('')

async function loadPosts() {
  try {
    const response = await fetch('/api/posts')

    if (response.status === 401) {
      await router.replace('/login')
      return
    }

    if (!response.ok) {
      loadError.value = 'Could not load posts.'
      return
    }

    posts.value = await response.json()
  } catch {
    loadError.value = 'Could not connect to the server.'
  } finally {
    loading.value = false
  }
}

async function logout() {
  logoutError.value = ''

  try {
    const response = await fetch('/api/logout', { method: 'POST' })

    if (!response.ok) {
      logoutError.value = 'Could not log out. Please try again.'
      return
    }

    await router.replace('/login')
  } catch {
    logoutError.value = 'Could not connect to the server.'
  }
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

onMounted(loadPosts)

const deletingAll = ref(false)
const deleteAllError = ref('')

async function deleteAllPosts() {
  if (deletingAll.value || !window.confirm('Delete all posts?')) return

  deletingAll.value = true
  deleteAllError.value = ''

  try {
    const response = await fetch('/api/posts', { method: 'DELETE' })

    if (response.status === 401) {
      await router.replace('/login')
      return
    }

    if (!response.ok) {
      deleteAllError.value = 'Could not delete posts.'
      return
    }

    posts.value = []
  } catch {
    deleteAllError.value = 'Could not connect to the server.'
  } finally {
    deletingAll.value = false
  }
}
</script>

<template>
  <main class="posts-page">
    <button type="button" @click="logout">Logout</button>
    <p v-if="logoutError" role="alert">{{ logoutError }}</p>

    <p v-if="loading">Loading posts…</p>
    <p v-else-if="loadError" role="alert">{{ loadError }}</p>
    <p v-else-if="posts.length === 0">No posts yet.</p>

    <ul v-else class="posts-list">
      <li v-for="post in posts" :key="post.id" class="post-card">
        <RouterLink :to="`/posts/${post.id}`" class="post-link">
          <time :datetime="post.created_at">{{ formatDate(post.created_at) }}</time>
          <p>{{ post.body }}</p>
        </RouterLink>
      </li>
    </ul>

    <div class="post-actions">
      <RouterLink to="/addpost" class="add-post-link">Add post</RouterLink>

      <button
        class="delete-all-button"
        type="button"
        :disabled="loading || deletingAll || posts.length === 0"
        @click="deleteAllPosts"
      >
        Delete all
       </button>
    </div>

    <p v-if="deleteAllError" role="alert">{{ deleteAllError }}</p>
  </main>
</template>

<style scoped>
.posts-page {
  width: min(36rem, calc(100% - 2rem));
  margin: 2rem auto;
}

.posts-list {
  list-style: none;
  padding: 0;
}

.post-card {
  margin-bottom: 0.75rem;
  padding: 1rem;
  border-radius: 0.5rem;
  background: #eee;
  color: #222;
  overflow-wrap: anywhere;
}

.post-link {
  display: block;
  padding: 1rem;
  color: inherit;
  text-decoration: none;
}

.post-card time {
  display: block;
  text-align: right;
  font-size: 0.875rem;
}

.post-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1rem;
}

.add-post-link,
.delete-all-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-height: 2.5rem;
  padding: 0.5rem 0.875rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  font: inherit;
  line-height: 1.2;
}

.add-post-link {
  background: #203d68;
  color: #fff;
  text-decoration: none;
}

.add-post-link:hover {
  background: #172f53;
}

.delete-all-button {
  background: #fff;
  color: #9f1239;
  border-color: #9f1239;
}

.delete-all-button:hover:not(:disabled) {
  background: #fff1f2;
}

.delete-all-button:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>