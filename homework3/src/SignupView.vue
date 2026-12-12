<script setup>
import { ref } from 'vue'

const email = ref('')
const password = ref('')
const errors = ref([])
const serverError = ref('')
const submitting = ref(false)

async function validateSignup() {
  const value = password.value
  const missing = []
  serverError.value = ''

  if (value.length < 8 || value.length > 14) {
    missing.push('Use 8–14 characters.')
  }
  if (!/[A-Z]/.test(value)) {
    missing.push('Include at least one uppercase letter.')
  }
  if ((value.match(/[a-z]/g) ?? []).length < 2) {
    missing.push('Include at least two lowercase letters.')
  }
  if (!/[0-9]/.test(value)) {
    missing.push('Include at least one digit.')
  }
  if (!/^[A-Z]/.test(value)) {
    missing.push('Start with an uppercase letter.')
  }
  if (!value.includes('_')) {
    missing.push('Include an underscore (_).')
  }

  errors.value = missing
  if (missing.length || submitting.value) return

  submitting.value = true

  try {
    const response = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.value.trim(),
        password: value
      })
    })

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      serverError.value = data.error || 'Registration failed.'
      return
    }

    window.location.assign('/')
  } catch {
    serverError.value = 'Could not connect to the server.'
  } finally {
    submitting.value = false
  }
}

function clearFeedback() {
  errors.value = []
  serverError.value = ''
}
</script>

<template>
  <main class="signup-page">
    <h1>Signup</h1>

    <form @submit.prevent="validateSignup" @input="clearFeedback">
      <div>
        <label for="signup-email">Email</label>
        <input
          id="signup-email"
          v-model="email"
          type="email"
          autocomplete="email"
          required
        >
      </div>

      <div>
        <label for="signup-password">Password</label>
        <input
          id="signup-password"
          v-model="password"
          type="password"
          autocomplete="new-password"
          required
        >
      </div>

      <div v-if="errors.length" role="alert">
        <p>The password is not valid.</p>
        <ul>
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <p v-if="serverError" role="alert">{{ serverError }}</p>

      <button type="submit" :disabled="submitting">
        {{ submitting ? 'Signing up…' : 'Signup' }}
      </button>
    </form>
  </main>
</template>