
<script setup lang="ts">
import { computed, ref } from 'vue'

interface Budget {
  id: number
  category: string
  limit: number
  spent: number
}

const budgets = ref<Budget[]>([
  { id: 1, category: 'Food', limit: 100, spent: 65 },
  { id: 2, category: 'Transport', limit: 50, spent: 20 },
  { id: 3, category: 'Shopping', limit: 80, spent: 75 },
])

const showForm = ref(false)
const category = ref('')
const limit = ref<number | null>(null)
const error = ref('')
const success = ref('')

const categories = [
  'Food',
  'Transport',
  'Shopping',
  'Education',
  'Entertainment',
  'Health',
  'Other',
]

const totalBudget = computed(() =>
  budgets.value.reduce((total, budget) => total + budget.limit, 0),
)

const totalSpent = computed(() =>
  budgets.value.reduce((total, budget) => total + budget.spent, 0),
)

const remaining = computed(() => totalBudget.value - totalSpent.value)

function formatCurrency(amount: number) {
  return `$${amount.toFixed(2)}`
}

function getPercentage(budget: Budget) {
  if (budget.limit <= 0) return 0
  return Math.min((budget.spent / budget.limit) * 100, 100)
}

function getRemaining(budget: Budget) {
  return budget.limit - budget.spent
}

function addBudget() {
  error.value = ''
  success.value = ''

  if (!category.value) {
    error.value = 'Please select a category.'
    return
  }

  if (limit.value === null || !Number.isFinite(limit.value) || limit.value <= 0) {
    error.value = 'Please enter a valid budget amount.'
    return
  }

  const alreadyExists = budgets.value.some(
    (budget) => budget.category === category.value,
  )

  if (alreadyExists) {
    error.value = 'A budget for this category already exists.'
    return
  }

  budgets.value.push({
    id: Date.now(),
    category: category.value,
    limit: limit.value,
    spent: 0,
  })

  success.value = `${category.value} budget created successfully.`

  category.value = ''
  limit.value = null
  showForm.value = false
}
</script>

<template>
  <main class="budgets-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">YOUR FINANCIAL PLAN</p>
        <h1>Budgets</h1>
        <p class="page-description">
          Set spending limits and keep your expenses under control.
        </p>
      </div>

      <button
        class="create-button"
        type="button"
        @click="showForm = !showForm; error = ''"
      >
        {{ showForm ? 'Cancel' : '+ Create Budget' }}
      </button>
    </header>

    <p v-if="success" class="success-message" role="status">
      {{ success }}
    </p>

    <!-- Create Budget Form -->
    <section v-if="showForm" class="form-panel">
      <h2>Create a Budget</h2>
      <p class="section-description">
        Choose a category and set your spending limit.
      </p>

      <form class="budget-form" @submit.prevent="addBudget">
        <div class="form-field">
          <label for="budget-category">Category</label>

          <div class="select-wrapper">
            <select id="budget-category" v-model="category">
              <option value="" disabled>Select a category</option>
              <option
                v-for="item in categories"
                :key="item"
                :value="item"
              >
                {{ item }}
              </option>
            </select>
          </div>
        </div>

        <div class="form-field">
          <label for="budget-limit">Budget limit ($)</label>
          <input
            id="budget-limit"
            v-model.number="limit"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="e.g. 100"
          />
        </div>

        <button class="save-button" type="submit">
          Save Budget
        </button>
      </form>

      <p v-if="error" class="error-message" role="alert">
        {{ error }}
      </p>
    </section>

    <!-- Budget Overview -->
    <section class="summary-section">
      <h2>Budget Overview</h2>
      <p class="section-description">
        Your current spending summary.
      </p>

      <div class="summary-grid">
        <article class="summary-card">
          <p>Total Budget</p>
          <h3>{{ formatCurrency(totalBudget) }}</h3>
        </article>

        <article class="summary-card">
          <p>Total Spent</p>
          <h3>{{ formatCurrency(totalSpent) }}</h3>
        </article>

        <article class="summary-card">
          <p>Remaining</p>
          <h3 :class="{ negative: remaining < 0 }">
            {{ formatCurrency(remaining) }}
          </h3>
        </article>
      </div>
    </section>

    <!-- Budget List -->
    <section class="budget-section">
      <div class="budget-heading">
        <div>
          <h2>My Budgets</h2>
          <p class="section-description">
            Track your spending by category.
          </p>
        </div>

        <span class="budget-count">
          {{ budgets.length }} categories
        </span>
      </div>

      <div v-if="budgets.length" class="budget-list">
        <article
          v-for="budget in budgets"
          :key="budget.id"
          class="budget-card"
        >
          <div class="budget-card-header">
            <div>
              <h3>{{ budget.category }}</h3>
              <p>
                {{ formatCurrency(budget.spent) }} spent of
                {{ formatCurrency(budget.limit) }}
              </p>
            </div>

            <strong>
              {{ getPercentage(budget).toFixed(0) }}%
            </strong>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              :style="{ width: `${getPercentage(budget)}%` }"
            ></div>
          </div>

          <div class="budget-footer">
            <span v-if="getRemaining(budget) >= 0">
              {{ formatCurrency(getRemaining(budget)) }} remaining
            </span>

            <span v-else class="over-text">
              {{ formatCurrency(Math.abs(getRemaining(budget))) }}
              over budget
            </span>

            <span>
              Limit: {{ formatCurrency(budget.limit) }}
            </span>
          </div>
        </article>
      </div>

      <div v-else class="empty-state">
        <h3>No budgets yet</h3>
        <p>Create your first budget to start tracking your spending.</p>
        <button
          class="save-button"
          type="button"
          @click="showForm = true"
        >
          Create Budget
        </button>
      </div>
    </section>
  </main>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.budgets-page {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 24px 32px;
  color: #333;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  margin-bottom: 32px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #888;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.4px;
}

.page-header h1 {
  margin: 0;
  color: #222;
  font-size: 32px;
}

.page-description {
  margin: 8px 0 0;
  color: #888;
  font-size: 16px;
  line-height: 1.5;
}

.create-button,
.save-button {
  min-height: 44px;
  padding: 11px 20px;
  border: none;
  border-radius: 24px;
  background: #252525;
  color: white;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.create-button:hover,
.save-button:hover {
  background: #444;
}

.section-description {
  margin: 6px 0 18px;
  color: #888;
  font-size: 14px;
}

/* Create Budget Form */
.form-panel {
  margin-bottom: 28px;
  padding: 24px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: white;
}

.form-panel h2,
.summary-section h2,
.budget-section h2 {
  margin: 0;
  color: #292929;
  font-size: 20px;
}

.budget-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  align-items: end;
  gap: 16px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.form-field label {
  color: #555;
  font-size: 14px;
  font-weight: 600;
}

.form-field input,
.select-wrapper select {
  display: block;
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1px solid #ddd;
  border-radius: 7px;
  background-color: white;
  color: #333;
  font-family: inherit;
  font-size: 14px;
}

.select-wrapper {
  position: relative;
  width: 100%;
}

.select-wrapper select {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 44px;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23555' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 16px center;
}

.form-field input:focus,
.select-wrapper select:focus {
  outline: none;
  border-color: #555;
}

.error-message {
  margin: 12px 0 0;
  color: #b34c4c;
  font-size: 13px;
}

.success-message {
  margin: -12px 0 24px;
  color: #39734a;
  font-size: 14px;
}

/* Budget Summary */
.summary-section {
  margin-bottom: 32px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.summary-card {
  padding: 22px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: white;
}

.summary-card p {
  margin: 0 0 12px;
  color: #777;
  font-size: 14px;
}

.summary-card h3 {
  margin: 0;
  color: #292929;
  font-size: 27px;
}

.summary-card h3.negative {
  color: #b34c4c;
}

/* Budget List */
.budget-section {
  padding: 24px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: white;
}

.budget-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

.budget-count {
  color: #888;
  font-size: 13px;
}

.budget-list {
  display: flex;
  flex-direction: column;
}

.budget-card {
  padding: 20px 0;
  border-bottom: 1px solid #ededed;
}

.budget-card:first-child {
  padding-top: 8px;
}

.budget-card:last-child {
  padding-bottom: 8px;
  border-bottom: none;
}

.budget-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.budget-card-header h3 {
  margin: 0;
  font-size: 16px;
}

.budget-card-header p {
  margin: 5px 0 0;
  color: #888;
  font-size: 13px;
}

.budget-card-header strong {
  color: #555;
  font-size: 14px;
}

.progress-track {
  width: 100%;
  height: 9px;
  overflow: hidden;
  border-radius: 20px;
  background: #ededed;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #555;
  transition: width 0.3s ease;
}

.budget-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
  color: #888;
  font-size: 13px;
}

.over-text {
  color: #b34c4c;
  font-weight: 600;
}

.empty-state {
  padding: 32px 10px;
  text-align: center;
}

.empty-state h3 {
  margin: 0;
  font-size: 17px;
}

.empty-state p {
  color: #888;
  font-size: 14px;
}

/* Responsive */
@media (max-width: 700px) {
  .budgets-page {
    padding: 24px 16px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .summary-grid,
  .budget-form {
    grid-template-columns: 1fr;
  }

  .budget-form .save-button {
    justify-self: start;
  }

  .budget-footer {
    flex-wrap: wrap;
  }
}
</style>

