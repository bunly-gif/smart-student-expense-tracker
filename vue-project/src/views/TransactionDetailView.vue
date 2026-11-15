
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useTransactionStore } from '@/stores/transaction'

const route = useRoute()
const store = useTransactionStore()

const transactionId = computed(() => String(route.params.id))

const transaction = computed(() =>
  store.transactions.find(
    (item) => String(item.id) === transactionId.value,
  ),
)

onMounted(() => {
  if (store.transactions.length === 0) {
    store.fetchTransactions()
  }
})
</script>

<template>
  <main class="detail-page">
    <RouterLink to="/transactions">← Back to Transactions</RouterLink>

    <h1>Transaction Details</h1>

    <p v-if="store.loading">Loading transaction...</p>

    <p v-else-if="store.error">
      {{ store.error }}
    </p>

    <section v-else-if="transaction" class="detail-card">
      <h2>{{ transaction.description }}</h2>

      <p class="amount">
        {{ transaction.type === 'income' ? '+' : '-' }}${{
          transaction.amount.toFixed(2)
        }}
      </p>

      <p><strong>Type:</strong> {{ transaction.type }}</p>
      <p><strong>Category:</strong> {{ transaction.category }}</p>
      <p><strong>Date:</strong> {{ transaction.date }}</p>
      <p><strong>Notes:</strong> {{ transaction.notes || 'No notes' }}</p>
      <p><strong>Transaction ID:</strong> {{ transaction.id }}</p>
    </section>

    <p v-else>Transaction not found.</p>
  </main>
</template>

<style scoped>
.detail-page {
  max-width: 700px;
  margin: 0 auto;
  padding: 24px;
}

.detail-page a {
  color: #555;
  text-decoration: none;
}

.detail-card {
  margin-top: 24px;
  padding: 24px;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
}

.amount {
  font-size: 28px;
  font-weight: 600;
}
</style>
