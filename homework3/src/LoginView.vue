<script setup>
import { ref } from 'vue'

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const submitting = ref(false)

function goToSignup() {
  window.location.assign('/signup')
}

async function login() {
  if (submitting.value) return

  errorMessage.value = ''
  submitting.value = true

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.value.trim(),
        password: password.value
      })
    })

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      errorMessage.value = data.error || 'Could not log in.'
      return
    }

    window.location.assign('/')
  } catch {
    errorMessage.value = 'Could not connect to the server.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="signup-page">
    <h1>Login</h1>

    <form @submit.prevent="login">
      <div>
        <label for="login-email">Email</label>
        <input
          id="login-email"
          v-model="email"
          type="email"
          autocomplete="username"
          required
        >
      </div>

      <div>
        <label for="login-password">Password</label>
        <input
          id="login-password"
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
        >
      </div>

      <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>

      <button type="submit" :disabled="submitting">
        {{ submitting ? 'Logging in…' : 'Login' }}
      </button>
      <button type="button" @click="goToSignup">Signup</button>
    </form>
  </main>
</template>