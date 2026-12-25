
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import TransactionForm from '@/components/transactions/TransactionForm.vue'
import { useTransactionStore } from '@/stores/transaction'
import type { Transaction, CreateTransaction } from '@/types/transaction'

type TransactionSubmission = CreateTransaction & {
  categoryId: number
}

const store = useTransactionStore()

const showForm = ref(false)
const editingTransaction = ref<Transaction | null>(null)
const searchQuery = ref('')
const selectedType = ref('all')
const selectedCategory = ref('all')
const sortOrder = ref('newest')

onMounted(() => {
  store.fetchTransactions()
})

const currentMonth = new Date().toISOString().slice(0, 7)

const monthlyTransactions = computed(() =>
  store.transactions.filter((transaction) =>
    transaction.date.startsWith(currentMonth),
  ),
)

const monthlyIncome = computed(() =>
  monthlyTransactions.value
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0),
)

const monthlyExpenses = computed(() =>
  monthlyTransactions.value
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0),
)

const monthlyBalance = computed(
  () => monthlyIncome.value - monthlyExpenses.value,
)

const categories = computed(() =>
  [...new Set(store.transactions.map((transaction) => transaction.category))]
    .sort(),
)

const incomeCount = computed(() =>
  store.transactions.filter((transaction) => transaction.type === 'income').length,
)

const expenseCount = computed(() =>
  store.transactions.filter((transaction) => transaction.type === 'expense').length,
)

const filteredTransactions = computed(() => {
  const query = searchQuery.value.toLowerCase()

  return [...store.transactions]
    .filter((transaction) => {
      const matchesSearch =
        transaction.description.toLowerCase().includes(query) ||
        transaction.category.toLowerCase().includes(query) ||
        transaction.date.includes(query)

      const matchesType =
        selectedType.value === 'all' ||
        transaction.type === selectedType.value

      const matchesCategory =
        selectedCategory.value === 'all' ||
        transaction.category === selectedCategory.value

      return matchesSearch && matchesType && matchesCategory
    })
    .sort((a, b) => {
      return sortOrder.value === 'newest'
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date)
    })
})

const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`

function formatMonth(month: string) {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

async function handleTransactionSubmit(
  transaction: TransactionSubmission,
) {
  try {
    if (editingTransaction.value) {
      await store.updateTransaction(
        editingTransaction.value.id,
        transaction,
      )
      editingTransaction.value = null
    } else {
      await store.addTransaction(transaction)
    }

    showForm.value = false
  } catch (error) {
    console.error('Failed to save transaction:', error)
  }
}

function handleEdit(transaction: Transaction) {
  editingTransaction.value = transaction
  showForm.value = true
}

function handleFormToggle() {
  showForm.value = !showForm.value
  editingTransaction.value = null
}
</script>

<template>
  <main class="transactions-page">

    <!-- Page heading -->
    <section class="page-heading">
      <div>
        <h1>Transactions</h1>
        <p>Record, search, and manage your income and expenses.</p>
      </div>

      <button class="add-button" @click="handleFormToggle">
        {{ showForm ? 'Cancel' : '+ Add Transaction' }}
      </button>
    </section>

    <!-- Transaction form -->
    <section v-if="showForm" class="form-section">
      <TransactionForm
        :initial-transaction="editingTransaction ?? undefined"
        @submit="handleTransactionSubmit"
      />
    </section>

    <!-- Loading -->
    <p v-if="store.loading" class="state-message">
      Loading transactions...
    </p>

    <!-- Error -->
    <p v-else-if="store.error" class="state-message error">
      {{ store.error }}
    </p>

    <template v-else>

      <!-- Transaction type tabs -->
      <section class="type-tabs">
        <button
          :class="{ active: selectedType === 'all' }"
          @click="selectedType = 'all'"
        >
          All Transactions
          <span>{{ store.transactions.length }}</span>
        </button>

        <button
          :class="{ active: selectedType === 'income' }"
          @click="selectedType = 'income'"
        >
          Income
          <span>{{ incomeCount }}</span>
        </button>

        <button
          :class="{ active: selectedType === 'expense' }"
          @click="selectedType = 'expense'"
        >
          Expenses
          <span>{{ expenseCount }}</span>
        </button>
      </section>

      <!-- Search and filters -->
      <section class="filters">
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search transactions..."
          aria-label="Search transactions"
        />

        <select v-model="selectedCategory" aria-label="Filter by category">
          <option value="all">All Categories</option>
          <option
            v-for="category in categories"
            :key="category"
            :value="category"
          >
            {{ category }}
          </option>
        </select>

        <select v-model="sortOrder" aria-label="Sort transactions">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </section>

      <!-- Transaction list -->
      <section class="transaction-section">
        <div class="section-heading">
          <h2>Transaction List</h2>
          <span>{{ filteredTransactions.length }} records</span>
        </div>

        <!-- Empty state -->
        <div v-if="store.transactions.length === 0" class="empty-state">
          <h3>No transactions yet</h3>
          <p>Add your first transaction to start tracking your money.</p>
          <button class="add-button" @click="handleFormToggle">
            + Add Transaction
          </button>
        </div>

        <!-- No search results -->
        <div v-else-if="filteredTransactions.length === 0" class="empty-state">
          <h3>No matching transactions</h3>
          <p>Try changing your search or filters.</p>
        </div>

        <!-- Table -->
        <div v-else class="table-container">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Type</th>
                <th class="amount-column">Amount</th>
                <th class="action-column">Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="transaction in filteredTransactions"
                :key="transaction.id"
              >
                <td>{{ transaction.date }}</td>

                <td class="description-cell">
                  <strong>{{ transaction.description }}</strong>
                  <small v-if="transaction.notes">
                    {{ transaction.notes }}
                  </small>
                </td>

                <td>
                  <span class="category-label">
                    {{ transaction.category }}
                  </span>
                </td>

                <td>
                  <span class="type-label" :class="transaction.type">
                    {{ transaction.type }}
                  </span>
                </td>

                <td class="amount-column">
                  <strong :class="transaction.type">
                    {{ transaction.type === 'income' ? '+' : '-' }}
                    {{ formatCurrency(transaction.amount) }}
                  </strong>
                </td>

                <td class="action-column">
                  <div class="actions">
                    <RouterLink
                      :to="{
                        name: 'transaction-detail',
                        params: { id: transaction.id },
                      }"
                      class="view-link"
                    >
                      View
                    </RouterLink>

                    <button
                      class="edit-button"
                      @click="handleEdit(transaction)"
                    >
                      Edit
                    </button>

                    <button
                      class="delete-button"
                      @click="store.removeTransaction(transaction.id)"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Monthly summary -->
      <section class="monthly-summary">
        <div class="summary-heading">
          <h2>Monthly Summary</h2>
          <span>{{ formatMonth(currentMonth) }}</span>
        </div>

        <div class="summary-grid">
          <article>
            <p>Total Income</p>
            <h3>+{{ formatCurrency(monthlyIncome) }}</h3>
          </article>

          <article>
            <p>Total Expenses</p>
            <h3>-{{ formatCurrency(monthlyExpenses) }}</h3>
          </article>

          <article>
            <p>Net Balance</p>
            <h3>{{ monthlyBalance >= 0 ? '+' : '-' }}{{ formatCurrency(Math.abs(monthlyBalance)) }}</h3>
          </article>
        </div>
      </section>

    </template>
  </main>
</template>

<style scoped>
.transactions-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 24px 48px;
  color: #333;
}

h1,
h2,
h3,
p {
  margin-top: 0;
}

h1 {
  font-size: 30px;
  margin-bottom: 8px;
}

h2 {
  font-size: 21px;
  margin-bottom: 0;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
}

.page-heading p {
  color: #888;
  margin-bottom: 0;
}

.add-button {
  padding: 12px 20px;
  background: #333;
  color: white;
  border: 1px solid #333;
  border-radius: 25px;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.add-button:hover {
  background: #555;
}

.form-section {
  padding: 24px;
  margin-bottom: 28px;
  border: 1px solid #ddd;
  border-radius: 12px;
}

.form-section h2 {
  margin-bottom: 20px;
}

.type-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 8px;
  margin-bottom: 20px;
  border: 1px solid #ddd;
  border-radius: 12px;
}

.type-tabs button {
  padding: 13px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #555;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.type-tabs button.active {
  background: #eee;
  color: #222;
}

.type-tabs button span {
  margin-left: 5px;
  color: #888;
  font-size: 12px;
}

.filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 190px 170px;
  gap: 12px;
  margin-bottom: 28px;
}

.filters input,
.filters select {
  min-width: 0;
  width: 100%;
  padding: 12px 40px 12px 14px;
  border: 1px solid #ccc;
  border-radius: 24px;
  background-color: white;
  color: #333;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
  appearance: none;

  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23333' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 15px center;
  background-size: 14px;
}

.transaction-section {
  padding: 24px;
  border: 1px solid #ccc;
  border-radius: 12px;
  margin-bottom: 28px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-heading span {
  color: #888;
  font-size: 13px;
}

.table-container {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 14px;
}

th,
td {
  padding: 16px 12px;
  border-bottom: 1px solid #eee;
  white-space: nowrap;
}

th {
  background: #f5f5f5;
  color: #666;
  font-weight: 600;
}

th:first-child {
  border-radius: 7px 0 0 7px;
}

th:last-child {
  border-radius: 0 7px 7px 0;
}

tbody tr:last-child td {
  border-bottom: none;
}

.description-cell strong,
.description-cell small {
  display: block;
}

.description-cell small {
  margin-top: 5px;
  color: #888;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.category-label,
.type-label {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 20px;
  background: #eee;
  font-size: 12px;
  text-align: center;
}

.type-label {
  text-transform: capitalize;
}

.amount-column {
  text-align: right;
}

.amount-column strong {
  white-space: nowrap;
}

.amount-column .income {
  color: #333;
}

.amount-column .expense {
  color: #555;
}

.action-column {
  text-align: right;
}

.actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
}

.actions a,
.actions button {
  padding: 0;
  border: none;
  background: none;
  color: #555;
  font: inherit;
  font-size: 13px;
  text-decoration: none;
  cursor: pointer;
}

.actions a:hover,
.actions button:hover {
  text-decoration: underline;
}

.delete-button {
  color: #888 !important;
}

.monthly-summary {
  padding: 24px;
  border: 1px solid #ccc;
  border-radius: 12px;
}

.summary-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.summary-heading span {
  color: #777;
  font-size: 14px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}

.summary-grid article {
  padding: 0 24px;
  border-right: 1px solid #ddd;
}

.summary-grid article:first-child {
  padding-left: 0;
}

.summary-grid article:last-child {
  border-right: none;
}

.summary-grid p {
  color: #777;
  font-size: 14px;
  margin-bottom: 8px;
}

.summary-grid h3 {
  font-size: 23px;
  margin-bottom: 0;
}

.empty-state,
.state-message {
  text-align: center;
  padding: 40px 20px;
  color: #888;
}

.empty-state h3 {
  color: #333;
}

.empty-state p {
  margin-bottom: 20px;
}

.error {
  color: #b00020;
}

@media (max-width: 850px) {
  .filters {
    grid-template-columns: 1fr 1fr;
  }

  .filters input {
    grid-column: 1 / -1;
  }
}

@media (max-width: 600px) {
  .transactions-page {
    padding: 24px 16px 36px;
  }

  .page-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .type-tabs button {
    font-size: 12px;
  }

  .filters {
    grid-template-columns: 1fr;
  }

  .filters input {
    grid-column: auto;
  }

  .transaction-section {
    padding: 14px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .summary-grid article {
    padding: 0;
    border-right: none;
    border-bottom: 1px solid #eee;
    padding-bottom: 14px;
  }

  .summary-grid article:last-child {
    border-bottom: none;
  }
}
</style>

