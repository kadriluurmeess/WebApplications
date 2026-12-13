<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const body = ref('')
const errorMessage = ref('')
const submitting = ref(false)

async function addPost() {
  if (submitting.value) return

  errorMessage.value = ''
  submitting.value = true

  try {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: body.value })
    })

    if (response.status === 401) {
      await router.push('/login')
      return
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      errorMessage.value = data.error || 'Could not add the post.'
      return
    }

    await router.push('/')
  } catch {
    errorMessage.value = 'Could not connect to the server.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="signup-page">
    <h1>Add Post</h1>

    <form @submit.prevent="addPost">
      <div>
        <label for="post-body">Body</label>
        <input id="post-body" v-model="body" type="text" required>
      </div>

      <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>

      <button type="submit" :disabled="submitting">Add</button>
    </form>
  </main>
</template>