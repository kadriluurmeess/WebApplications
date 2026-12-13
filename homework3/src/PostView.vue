<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const body = ref('')
const loading = ref(true)
const errorMessage = ref('')

watch(() => route.params.id, async (id, _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())

  loading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch(`/api/posts/${encodeURIComponent(id)}`, {
      signal: controller.signal
    })

    if (response.status === 401) {
      await router.replace('/login')
      return
    }

    const data = await response.json()

    if (!response.ok) {
      errorMessage.value = data.error || 'Could not load the post.'
      return
    }

    body.value = data.body
  } catch (error) {
    if (error.name !== 'AbortError') {
      errorMessage.value = 'Could not connect to the server.'
    }
  } finally {
    if (!controller.signal.aborted) loading.value = false
  }
}, { immediate: true })

const saving = ref(false)
const actionError = ref('')

async function changePost(method) {
  if (saving.value) return

  saving.value = true
  actionError.value = ''

  try {
    const options = { method }

    if (method === 'PUT') {
      options.headers = { 'Content-Type': 'application/json' }
      options.body = JSON.stringify({ body: body.value })
    }

    const id = encodeURIComponent(route.params.id)
    const response = await fetch(`/api/posts/${id}`, options)

    if (response.status === 401) {
      await router.replace('/login')
      return
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      actionError.value = data.error || 'Could not save your changes.'
      return
    }

    await router.push('/')
  } catch {
    actionError.value = 'Could not connect to the server.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <main class="signup-page">
    <h1>A Post</h1>

    <p v-if="loading">Loading post…</p>
    <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>

    <form v-else @submit.prevent="changePost('PUT')">
        <div>
            <label for="edit-post-body">Body</label>
            <input id="edit-post-body" v-model="body" type="text" required>
        </div>

        <p v-if="actionError" role="alert">{{ actionError }}</p>

        <button type="submit" :disabled="saving">Update</button>
        <button type="button" :disabled="saving" @click="changePost('DELETE')">
            Delete
        </button>
    </form>

    <RouterLink to="/">Back to Home</RouterLink>
  </main>
</template>