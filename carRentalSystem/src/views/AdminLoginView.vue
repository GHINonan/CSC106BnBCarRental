<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

const email = ref('')
const password = ref('')
const message = ref('')

function handleLogin() {
  // TODO: Verify credentials through a secure server-side authentication endpoint.
  message.value = 'Authentication is not connected yet. Add the secure login flow here.'
}
</script>

<template>
  <v-main class="admin-page">
    <v-container class="admin-container">
      <header class="admin-topbar">
        <RouterLink class="admin-brand" to="/">
          <span class="admin-brand-mark">D</span>
          <span>DRIVEWAY <span class="admin-brand-suffix">ADMIN</span></span>
        </RouterLink>
        <RouterLink class="admin-topbar-link" to="/">Back to website</RouterLink>
      </header>

      <main class="login-layout">
        <section class="login-card">
          <p class="admin-eyebrow">ADMINISTRATOR ACCESS</p>
          <h1>Sign in</h1>
          <p class="login-description">Enter your administrator credentials.</p>
          <form class="login-form" @submit.prevent="handleLogin">
            <v-text-field
              v-model="email"
              autocomplete="username"
              label="Email address"
              required
              type="email"
              variant="outlined"
            />
            <v-text-field
              v-model="password"
              autocomplete="current-password"
              label="Password"
              required
              type="password"
              variant="outlined"
            />
            <v-btn block color="primary" size="large" type="submit">
              Sign in
            </v-btn>
          </form>

          <p v-if="message" class="login-message" role="status">{{ message }}</p>
          <p class="auth-note">
            Sign-in is not connected yet. Add server-side authentication and
            protect the admin route before using real accounts.
          </p>
        </section>
      </main>
    </v-container>
  </v-main>
</template>
