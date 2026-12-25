
<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();

const name = ref('');
const email = ref('');
const password = ref('');
const errorMessage = ref('');

async function handleRegister() {
  errorMessage.value = '';

  try {
    await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
    });

    router.push('/');
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Registration failed.';
  }
}
</script>

<template>
  <main class="auth-page">
    <h1>Create an account</h1>
    <p>Start managing your student expenses.</p>

    <form @submit.prevent="handleRegister">
      <label for="name">Full name</label>
      <input
        id="name"
        v-model="name"
        type="text"
        required
        autocomplete="name"
      />

      <label for="email">Email</label>
      <input
        id="email"
        v-model="email"
        type="email"
        required
        autocomplete="email"
      />

      <label for="password">Password</label>
      <input
        id="password"
        v-model="password"
        type="password"
        minlength="8"
        required
        autocomplete="new-password"
      />

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

      <button type="submit" :disabled="auth.isLoading">
        {{ auth.isLoading ? 'Creating account...' : 'Register' }}
      </button>
    </form>

    <p>
      Already have an account?
      <RouterLink to="/login">Log in</RouterLink>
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

