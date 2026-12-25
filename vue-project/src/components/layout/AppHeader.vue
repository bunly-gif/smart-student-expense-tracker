
<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <header class="site-header">
    <div class="header-container">
      <RouterLink to="/" class="brand">
        <span class="brand-icon">↗</span>
        Expense Tracker
      </RouterLink>
      
      <nav class="navigation">
        <RouterLink to="/" exact-active-class="active">
          Dashboard
        </RouterLink>
        <RouterLink to="/transactions" active-class="active">
          Transactions
        </RouterLink>
        <RouterLink to="/budgets" active-class="active">
          Budgets
        </RouterLink>
        <RouterLink to="/goals" active-class="active">
          Goals
        </RouterLink>

        <button class="logout-button" @click="handleLogout">
          Log out
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  border-bottom: 1px solid #e5e5e5;
  background: white;
}

.header-container {
  max-width: 1200px;
  margin: auto;
  padding: 18px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #333;
  text-decoration: none;
  font-size: 18px;
  font-weight: 700;
}

.brand-icon {
  width: 34px;
  height: 34px;
  border: 1px solid #ccc;
  border-radius: 50%;
  display: grid;
  place-items: center;
}

.navigation {
  display: flex;
  gap: 28px;
}

.navigation a {
  color: #777;
  text-decoration: none;
  font-size: 14px;
}

.navigation a.active {
  color: #222;
  font-weight: 700;
}

@media (max-width: 750px) {
  .header-container {
    flex-direction: column;
    align-items: flex-start;
  }

  .navigation {
    flex-wrap: wrap;
    gap: 16px;
  }
}

.logout-button {
  border: 1px solid #ccc;
  border-radius: 20px;
  padding: 7px 15px;
  background: white;
  color: #555;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.logout-button:hover {
  background: #eee;
}
</style>
