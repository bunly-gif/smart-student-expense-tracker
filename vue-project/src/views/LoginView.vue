<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();

const email = ref('');
const password = ref('');
const errorMessage = ref('');

async function handleLogin() {
  errorMessage.value = '';

  try {
    await auth.login({
      email: email.value,
      password: password.value,
    });
    router.push('/');
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Login failed.';
  }
}
</script>

<template>
  <main class="auth-page">
    <h1>Welcome back</h1>
    <p>Log in to your account.</p>

    <form @submit.prevent="handleLogin">
      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" required />

      <label for="password">Password</label>
      <input id="password" v-model="password" type="password" required />

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

      <button type="submit" :disabled="auth.isLoading">
        {{ auth.isLoading ? 'Logging in...' : 'Log in' }}
      </button>
    </form>

    <p>
      Don't have an account?
      <RouterLink to="/register">Register</RouterLink>
    </p>
  </main>
</template>

<style scoped>
.auth-page {
  max-width: 400px;
  margin: 60px auto;
  padding: 24px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

input,
button {
  padding: 10px;
}

.error {
  color: red;
}
</style>
