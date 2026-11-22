<script setup>
import { ref } from 'vue'

const email = ref('')
const password = ref('')
const errors = ref([])
const valid = ref(false)

// Ülesanne 6: kontrollime, kas parool vastab kõigile kuuele nõudele.
// Kui mõni tingimus pole täidetud, lisame vastava veateate.
function validateSignup() {

  // Võtame kasutaja sisestatud parooli ja loome tühja veateadete nimekirja.
  const value = password.value
  const missing = []

  // Kontrollime parooli pikkust (8–14 märki), suuri ja väikeseid tähti,
  // numbrit, algust suure tähega ning alakriipsu olemasolu.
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
  // Salvestame leitud vead.
  // Parool on sobiv ainult siis, kui ühtegi viga ei leitud.
  errors.value = missing
  valid.value = missing.length === 0
}

// Eemaldame varasemad teated, kui kasutaja muudab vormi sisestust.
function clearFeedback() {
  errors.value = []
  valid.value = false
}
</script>

<template>
  <!-- Ülesanne 5: registreerimisvorm e-posti ja parooli sisestamiseks. -->
  <main class="signup-page">
    <h1>Signup</h1>

    <form @submit.prevent="validateSignup" @input="clearFeedback">
      <div>
        <label for="signup-email">Email</label>
        <input id="signup-email" v-model="email" type="email"
               autocomplete="email" required>
      </div>

      <div>
        <label for="signup-password">Password</label>
        <input id="signup-password" v-model="password" type="password"
               autocomplete="new-password">
      </div>

      <!-- Ülesanne 6: kuvame kõik parooli tingimused, mida ei täidetud. -->
      <div v-if="errors.length" role="alert">
        <p>The password is not valid.</p>
        <ul>
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <p v-if="valid" role="status">The password meets all requirements.</p>
      <button type="submit">Signup</button>
    </form>
    
  </main>

  
</template>