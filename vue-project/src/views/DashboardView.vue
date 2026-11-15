
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useTransactionStore } from '@/stores/transaction'

const store = useTransactionStore()

onMounted(() => {
  store.fetchTransactions()
})

const totalIncome = computed(() =>
  store.transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0),
)

const totalExpenses = computed(() =>
  store.transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0),
)

const balance = computed(() => totalIncome.value - totalExpenses.value)

const recentTransactions = computed(() =>
  [...store.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5),
)

const currentMonth = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
}).format(new Date())

const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`
</script>

<template>
  <main class="dashboard">

    <!-- Welcome section -->
    <section class="welcome">
      <div class="welcome-content">
        <p class="welcome-label">EXPENSE TRACKER</p>

        <h1>Your Financial Overview</h1>

        <p class="welcome-description">
          A clear view of your income, expenses, and balance for {{ currentMonth }}.
        </p>

        <div class="quick-actions">
          <RouterLink to="/transactions" class="primary-link">
            <span>＋</span> Add Transaction
          </RouterLink>

          <RouterLink to="/transactions" class="secondary-link">
            View Transactions →
          </RouterLink>
        </div>
      </div>

      <div class="welcome-visual">
        <div class="visual-symbol">↗</div>
        <p>YOUR MONEY, YOUR PLAN</p>
      </div>
    </section>

    <!-- Loading state -->
    <p v-if="store.loading" class="state-message">
      Loading your financial overview...
    </p>

    <!-- Error state -->
    <p v-else-if="store.error" class="state-message error">
      {{ store.error }}
    </p>

    <template v-else>

      <!-- Financial overview -->
      <section class="section">
        <h2>Financial Overview</h2>

        <div class="overview-grid">
          <article class="overview-card">
            <span class="overview-icon">↓</span>
            <div>
              <p>Total Income</p>
              <h3>{{ formatCurrency(totalIncome) }}</h3>
            </div>
          </article>

          <article class="overview-card">
            <span class="overview-icon">↑</span>
            <div>
              <p>Total Expenses</p>
              <h3>{{ formatCurrency(totalExpenses) }}</h3>
            </div>
          </article>

          <article class="overview-card">
            <span class="overview-icon">▣</span>
            <div>
              <p>Remaining Balance</p>
              <h3>{{ formatCurrency(balance) }}</h3>
            </div>
          </article>
        </div>
      </section>

      <!-- Recent transactions -->
      <section class="section recent-section">
        <div class="section-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Your latest financial activity.</p>
          </div>

          <RouterLink to="/transactions" class="text-link">
            View All Transactions →
          </RouterLink>
        </div>

        <div v-if="recentTransactions.length === 0" class="empty-message">
          <h3>No transactions yet</h3>
          <p>Add your first transaction to see it here.</p>
          <RouterLink to="/transactions" class="primary-link">
            Add Transaction
          </RouterLink>
        </div>

        <div v-else class="transaction-list">
          <article
            v-for="transaction in recentTransactions"
            :key="transaction.id"
            class="recent-item"
          >
            <div class="transaction-date">
              {{ transaction.date }}
            </div>

            <div class="transaction-icon">
              {{ transaction.type === 'income' ? '↗' : '↘' }}
            </div>

            <div class="transaction-info">
              <strong>{{ transaction.description }}</strong>
              <small>{{ transaction.category }}</small>
            </div>

            <span class="category-label">
              {{ transaction.category }}
            </span>

            <strong
              class="transaction-amount"
              :class="transaction.type"
            >
              {{ transaction.type === 'income' ? '+' : '-' }}
              {{ formatCurrency(transaction.amount) }}
            </strong>

            <RouterLink
              :to="{
                name: 'transaction-detail',
                params: { id: transaction.id },
              }"
              class="details-link"
            >
              View
            </RouterLink>
          </article>
        </div>
      </section>

      <!-- Quick access -->
      <section class="section quick-access-section">
        <h2>Manage Your Money</h2>

        <div class="manage-grid">
          <RouterLink to="/budgets" class="manage-card">
            <span class="manage-icon">▤</span>
            <div>
              <h3>Budgets</h3>
              <p>Set spending limits and stay in control.</p>
              <span class="manage-link">Explore Budgets →</span>
            </div>
          </RouterLink>

          <RouterLink to="/goals" class="manage-card">
            <span class="manage-icon">◎</span>
            <div>
              <h3>Savings Goals</h3>
              <p>Set targets and follow your savings progress.</p>
              <span class="manage-link">Explore Goals →</span>
            </div>
          </RouterLink>
        </div>
      </section>

    </template>
  </main>
</template>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 48px;
  color: #333;
}

h1,
h2,
h3,
p {
  margin-top: 0;
}

h1 {
  font-size: 32px;
  margin-bottom: 12px;
}

h2 {
  font-size: 22px;
  margin-bottom: 20px;
}

.welcome {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  align-items: center;
  gap: 40px;
  padding: 28px 12px 36px;
  border-bottom: 1px solid #e5e5e5;
  margin-bottom: 36px;
}

.welcome-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: #888;
  margin-bottom: 14px;
}

.welcome-description {
  color: #777;
  font-size: 16px;
  margin-bottom: 24px;
}

.quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.primary-link,
.secondary-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 24px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
}

.primary-link {
  background: #333;
  color: white;
}

.secondary-link {
  border: 1px solid #bbb;
  color: #333;
}

.primary-link:hover {
  background: #555;
}

.secondary-link:hover {
  background: #f5f5f5;
}

.welcome-visual {
  min-height: 170px;
  border: 1px solid #ddd;
  border-radius: 10px;
  background: #f8f8f8;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 14px;
}

.visual-symbol {
  width: 76px;
  height: 76px;
  border: 1px solid #888;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 40px;
  font-weight: 300;
}

.welcome-visual p {
  color: #777;
  font-size: 11px;
  letter-spacing: 2px;
  margin: 0;
}

.section {
  margin-bottom: 40px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.overview-card {
  min-height: 116px;
  display: flex;
  align-items: center;
  gap: 22px;
  border: 1px solid #ccc;
  border-radius: 12px;
  padding: 22px;
}

.overview-icon {
  font-size: 36px;
  font-weight: 400;
  color: #333;
  min-width: 34px;
  text-align: center;
}

.overview-card p {
  color: #777;
  font-size: 14px;
  margin-bottom: 7px;
}

.overview-card h3 {
  font-size: 25px;
  margin-bottom: 0;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

.section-heading h2 {
  margin-bottom: 5px;
}

.section-heading p {
  color: #888;
  font-size: 14px;
  margin-bottom: 0;
}

.text-link {
  color: #333;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}

.text-link:hover,
.details-link:hover {
  text-decoration: underline;
}

.transaction-list {
  border: 1px solid #ddd;
  border-radius: 10px;
  padding: 8px 20px;
}

.recent-item {
  display: grid;
  grid-template-columns: 120px 36px minmax(0, 1fr) 120px 120px 45px;
  align-items: center;
  gap: 14px;
  padding: 17px 4px;
  border-bottom: 1px solid #eee;
}

.recent-item:last-child {
  border-bottom: none;
}

.transaction-date {
  color: #777;
  font-size: 13px;
}

.transaction-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f2f2f2;
  display: grid;
  place-items: center;
  font-size: 18px;
}

.transaction-info strong,
.transaction-info small {
  display: block;
}

.transaction-info small {
  display: none;
  color: #888;
  margin-top: 4px;
}

.category-label {
  justify-self: center;
  min-width: 90px;
  text-align: center;
  background: #eee;
  border-radius: 20px;
  padding: 5px 12px;
  font-size: 12px;
}

.transaction-amount {
  text-align: right;
  white-space: nowrap;
  font-size: 14px;
}

.transaction-amount.income {
  color: #333;
}

.transaction-amount.expense {
  color: #555;
}

.details-link {
  text-align: right;
  color: #555;
  font-size: 13px;
  text-decoration: none;
}

.manage-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.manage-card {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  padding: 24px;
  border: 1px solid #ccc;
  border-radius: 10px;
  color: #333;
  text-decoration: none;
  transition: background 0.2s;
}

.manage-card:hover {
  background: #f8f8f8;
}

.manage-icon {
  font-size: 32px;
}

.manage-card h3 {
  font-size: 18px;
  margin-bottom: 8px;
}

.manage-card p {
  color: #777;
  font-size: 14px;
  margin-bottom: 16px;
}

.manage-link {
  font-size: 13px;
  font-weight: 600;
}

.empty-message,
.state-message {
  text-align: center;
  color: #888;
  padding: 32px 16px;
}

.empty-message h3 {
  color: #333;
}

.empty-message .primary-link {
  margin-top: 12px;
}

.error {
  color: #b00020;
}

@media (max-width: 900px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }

  .recent-item {
    grid-template-columns: 100px 32px minmax(0, 1fr) 100px 100px;
  }

  .details-link {
    display: none;
  }
}

@media (max-width: 650px) {
  .dashboard {
    padding: 24px 16px 36px;
  }

  .welcome {
    grid-template-columns: 1fr;
    gap: 24px;
    padding: 20px 0 28px;
  }

  h1 {
    font-size: 26px;
  }

  .welcome-visual {
    min-height: 120px;
  }

  .overview-grid,
  .manage-grid {
    grid-template-columns: 1fr;
  }

  .recent-item {
    grid-template-columns: 1fr auto;
    gap: 8px;
  }

  .transaction-date,
  .transaction-icon,
  .category-label,
  .details-link {
    display: none;
  }

  .transaction-info small {
    display: block;
  }

  .transaction-amount {
    grid-column: 2;
    grid-row: 1;
  }

  .section-heading {
    align-items: flex-start;
  }
}
</style>
