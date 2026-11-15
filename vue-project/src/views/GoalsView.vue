
<script setup lang="ts">
import { computed, ref } from 'vue'

interface Goal {
  id: number
  name: string
  targetAmount: number
  currentAmount: number
}

interface Activity {
  id: number
  goalName: string
  amount: number
  date: string
}

const goals = ref<Goal[]>([
  {
    id: 1,
    name: 'New Laptop',
    targetAmount: 1000,
    currentAmount: 350,
  },
  {
    id: 2,
    name: 'Emergency Fund',
    targetAmount: 500,
    currentAmount: 200,
  },
])

const activities = ref<Activity[]>([])

const showCreateForm = ref(false)
const showUpdateForm = ref(false)

const goalName = ref('')
const targetAmount = ref<number | null>(null)
const selectedGoalId = ref<number | null>(null)
const contributionAmount = ref<number | null>(null)

const createError = ref('')
const updateError = ref('')

const totalSaved = computed(() =>
  goals.value.reduce((total, goal) => total + goal.currentAmount, 0),
)

const totalTarget = computed(() =>
  goals.value.reduce((total, goal) => total + goal.targetAmount, 0),
)

const remainingAmount = computed(() =>
  Math.max(totalTarget.value - totalSaved.value, 0),
)

const completedGoals = computed(() =>
  goals.value.filter((goal) => goal.currentAmount >= goal.targetAmount).length,
)

const featuredGoal = computed(() => goals.value[0] ?? null)

const featuredMilestones = computed(() => {
  if (!featuredGoal.value) return []

  const goal = featuredGoal.value

  return [25, 50, 75, 100].map((percentage) => ({
    percentage,
    amount: (goal.targetAmount * percentage) / 100,
    reached:
      goal.currentAmount >= (goal.targetAmount * percentage) / 100,
  }))
})

function getPercentage(goal: Goal): number {
  return Math.min(
    Math.round((goal.currentAmount / goal.targetAmount) * 100),
    100,
  )
}

function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`
}

function closeCreateForm() {
  showCreateForm.value = false
  goalName.value = ''
  targetAmount.value = null
  createError.value = ''
}

function createGoal() {
  createError.value = ''

  if (!goalName.value.trim()) {
    createError.value = 'Please enter a goal name.'
    return
  }

  if (
    goals.value.some(
      (goal) =>
        goal.name.toLowerCase() === goalName.value.trim().toLowerCase(),
    )
  ) {
    createError.value = 'This goal already exists.'
    return
  }

  if (
    targetAmount.value === null ||
    !Number.isFinite(targetAmount.value) ||
    targetAmount.value <= 0
  ) {
    createError.value = 'Target amount must be greater than zero.'
    return
  }

  goals.value.push({
    id: Date.now(),
    name: goalName.value.trim(),
    targetAmount: targetAmount.value,
    currentAmount: 0,
  })

  closeCreateForm()
}

function openUpdateForm(goal: Goal) {
  selectedGoalId.value = goal.id
  contributionAmount.value = null
  updateError.value = ''
  showUpdateForm.value = true
}

function closeUpdateForm() {
  showUpdateForm.value = false
  selectedGoalId.value = null
  contributionAmount.value = null
  updateError.value = ''
}

function updateSavings() {
  updateError.value = ''

  const goal = goals.value.find(
    (item) => item.id === selectedGoalId.value,
  )

  if (!goal) {
    updateError.value = 'Please select a valid goal.'
    return
  }

  if (
    contributionAmount.value === null ||
    !Number.isFinite(contributionAmount.value) ||
    contributionAmount.value <= 0
  ) {
    updateError.value = 'Enter an amount greater than zero.'
    return
  }

  if (goal.currentAmount + contributionAmount.value > goal.targetAmount) {
    updateError.value = 'This amount exceeds your goal target.'
    return
  }

  goal.currentAmount += contributionAmount.value

  activities.value.unshift({
    id: Date.now(),
    goalName: goal.name,
    amount: contributionAmount.value,
    date: new Date().toLocaleDateString(),
  })

  closeUpdateForm()
}
</script>

<template>
  <main class="goals-page">
    <!-- Page Header -->
    <header class="page-header">
      <div>
        <p class="eyebrow">PERSONAL SAVINGS PLANNER</p>
        <h1>Savings Journey</h1>
        <p class="page-description">
          Every goal starts with a small step. Keep moving towards yours.
        </p>
      </div>

      <button
        class="primary-button"
        @click="showCreateForm ? closeCreateForm() : (showCreateForm = true)"
      >
        {{ showCreateForm ? 'Close Form' : '+ Create New Goal' }}
      </button>
    </header>

    <!-- Savings Overview -->
    <section class="overview-section">
      <article class="overview-card">
        <span class="overview-label">Total Savings</span>
        <strong>{{ formatMoney(totalSaved) }}</strong>
        <span class="overview-note">Across {{ goals.length }} goals</span>
      </article>

      <article class="overview-card">
        <span class="overview-label">Remaining to Target</span>
        <strong>{{ formatMoney(remainingAmount) }}</strong>
        <span class="overview-note">Combined savings targets</span>
      </article>

      <article class="overview-card">
        <span class="overview-label">Goals Completed</span>
        <strong>{{ completedGoals }} / {{ goals.length }}</strong>
        <span class="overview-note">Keep working towards them</span>
      </article>
    </section>

    <!-- Create Goal Form -->
    <section v-if="showCreateForm" class="form-panel">
      <div class="panel-heading">
        <div>
          <h2>Create a Savings Goal</h2>
          <p>What are you saving for?</p>
        </div>

        <button
          type="button"
          class="close-button"
          aria-label="Close create goal form"
          @click="closeCreateForm"
        >
          ×
        </button>
      </div>

      <form class="form-content" @submit.prevent="createGoal">
        <label>
          Goal Name
          <input
            v-model="goalName"
            type="text"
            placeholder="e.g. New Phone"
          />
        </label>

        <label>
          Target Amount ($)
          <input
            v-model.number="targetAmount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter target amount"
          />
        </label>

        <p v-if="createError" class="error-message">
          {{ createError }}
        </p>

        <div class="form-actions">
          <button
            type="button"
            class="secondary-button"
            @click="closeCreateForm"
          >
            Cancel
          </button>

          <button type="submit" class="primary-button">
            Save Goal
          </button>
        </div>
      </form>
    </section>

    <!-- Update Savings Form -->
    <section v-if="showUpdateForm" class="form-panel">
      <div class="panel-heading">
        <div>
          <h2>Update Savings</h2>
          <p>Add money to one of your savings goals.</p>
        </div>

        <button
          type="button"
          class="close-button"
          aria-label="Close update savings form"
          @click="closeUpdateForm"
        >
          ×
        </button>
      </div>

      <form class="form-content" @submit.prevent="updateSavings">
        <label>
          Selected Goal
          <select v-model.number="selectedGoalId">
            <option
              v-for="goal in goals.filter(
                (item) => item.currentAmount < item.targetAmount,
              )"
              :key="goal.id"
              :value="goal.id"
            >
              {{ goal.name }}
            </option>
          </select>
        </label>

        <label>
          Contribution Amount ($)
          <input
            v-model.number="contributionAmount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount to add"
          />
        </label>

        <p v-if="updateError" class="error-message">
          {{ updateError }}
        </p>

        <div class="form-actions">
          <button
            type="button"
            class="secondary-button"
            @click="closeUpdateForm"
          >
            Cancel
          </button>

          <button type="submit" class="primary-button">
            Add Savings
          </button>
        </div>
      </form>
    </section>

    <!-- Featured Goal -->
    <section v-if="featuredGoal" class="featured-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">YOUR CURRENT FOCUS</p>
          <h2>Featured Goal</h2>
        </div>

        <span class="status-label">
          {{
            getPercentage(featuredGoal) === 100
              ? 'Completed'
              : 'In Progress'
          }}
        </span>
      </div>

      <article class="featured-card">
        <div class="featured-main">
          <div class="featured-title-row">
            <div>
              <h3>{{ featuredGoal.name }}</h3>
              <p>One step closer to something you want.</p>
            </div>

            <span class="featured-percentage">
              {{ getPercentage(featuredGoal) }}%
            </span>
          </div>

          <div class="featured-amounts">
            <strong>
              {{ formatMoney(featuredGoal.currentAmount) }}
            </strong>
            <span>
              of {{ formatMoney(featuredGoal.targetAmount) }}
            </span>
          </div>

          <div class="progress-track large-track">
            <div
              class="progress-fill"
              :style="{
                width: `${getPercentage(featuredGoal)}%`,
              }"
            ></div>
          </div>

          <div class="progress-labels">
            <span>{{ getPercentage(featuredGoal) }}% achieved</span>
            <span>
              {{
                formatMoney(
                  featuredGoal.targetAmount - featuredGoal.currentAmount,
                )
              }}
              to go
            </span>
          </div>

          <button
            v-if="featuredGoal.currentAmount < featuredGoal.targetAmount"
            class="secondary-button update-button"
            @click="openUpdateForm(featuredGoal)"
          >
            + Add to Savings
          </button>

          <p v-else class="success-message">
            You've reached this savings goal!
          </p>
        </div>

        <!-- Milestones Under Featured Goal -->
        <div class="milestone-panel">
          <div class="milestone-heading">
            <h4>Milestones</h4>
            <p>Small achievements along the way.</p>
          </div>

          <div class="milestone-list">
            <div
              v-for="milestone in featuredMilestones"
              :key="milestone.percentage"
              class="milestone-item"
            >
              <span
                class="milestone-icon"
                :class="{ reached: milestone.reached }"
              >
                {{ milestone.reached ? '✓' : '○' }}
              </span>

              <div class="milestone-info">
                <strong>
                  {{ milestone.percentage }}% milestone
                </strong>
                <span>{{ formatMoney(milestone.amount) }}</span>

                <span
                  :class="
                    milestone.reached
                      ? 'reached-label'
                      : 'pending-label'
                  "
                >
                  {{ milestone.reached ? 'Reached' : 'Upcoming' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>

    <!-- Savings Activity -->
    <section class="activity-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">YOUR CONTRIBUTIONS</p>
          <h2>Savings Activity</h2>
        </div>

        <span class="goal-count">Recent updates</span>
      </div>

      <div v-if="activities.length" class="activity-list">
        <div
          v-for="activity in activities"
          :key="activity.id"
          class="activity-item"
        >
          <div class="activity-icon">+</div>

          <div class="activity-details">
            <strong>{{ activity.goalName }}</strong>
            <span>{{ activity.date }}</span>
          </div>

          <strong class="activity-amount">
            +{{ formatMoney(activity.amount) }}
          </strong>
        </div>
      </div>

      <div v-else class="empty-activity">
        <p>No savings activity yet.</p>
        <span>
          Add money to a goal to see your contributions here.
        </span>
      </div>
    </section>
  </main>
</template>

<style scoped>
/* Page Layout */

.goals-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 24px 48px;
  color: #292929;
  font-family: inherit;
}

.page-header,
.section-heading,
.featured-title-row,
.featured-amounts,
.progress-labels,
.panel-heading,
.form-actions,
.activity-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.page-header {
  margin-bottom: 34px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #888;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
}

h1 {
  margin: 0 0 8px;
  font-size: 34px;
  font-weight: 700;
}

.page-description {
  margin: 0;
  color: #777;
  font-size: 15px;
}

/* Buttons */

.primary-button,
.secondary-button {
  padding: 12px 20px;
  border-radius: 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.primary-button {
  border: 1px solid #252525;
  background: #252525;
  color: white;
}

.primary-button:hover {
  background: #444;
}

.secondary-button {
  border: 1px solid #ddd;
  background: white;
  color: #333;
}

.secondary-button:hover {
  background: #f5f5f5;
}

/* Overview */

.overview-section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 40px;
}

.overview-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 108px;
  padding: 22px;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  background: white;
}

.overview-label {
  color: #777;
  font-size: 14px;
}

.overview-card strong {
  font-size: 27px;
}

.overview-note {
  color: #888;
  font-size: 12px;
}

/* Forms */

.form-panel {
  margin-bottom: 36px;
  padding: 24px;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  background: white;
}

.panel-heading {
  margin-bottom: 22px;
}

.panel-heading h2 {
  margin: 0 0 5px;
  font-size: 20px;
}

.panel-heading p {
  margin: 0;
  color: #777;
  font-size: 13px;
}

.close-button {
  border: 0;
  background: transparent;
  color: #777;
  font-size: 25px;
  cursor: pointer;
}

.form-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.form-content label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}

.form-content input,
.form-content select {
  box-sizing: border-box;
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  font: inherit;
  font-weight: 400;
}

.form-content input:focus,
.form-content select:focus {
  outline: 1px solid #777;
  border-color: #777;
}

.error-message {
  grid-column: 1 / -1;
  margin: 0;
  color: #c0392b;
  font-size: 13px;
}

.form-actions {
  grid-column: 1 / -1;
  justify-content: flex-end;
}

/* Section Headings */

.featured-section,
.activity-section {
  margin-bottom: 40px;
}

.section-heading {
  margin-bottom: 18px;
}

.section-heading h2 {
  margin: 0;
  font-size: 21px;
}

.status-label,
.goal-count {
  padding: 7px 12px;
  border-radius: 20px;
  background: #f3f3f3;
  color: #555;
  font-size: 12px;
  font-weight: 600;
}

/* Featured Goal */

.featured-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  background: white;
}

.featured-main {
  padding: 28px;
}

.featured-title-row {
  align-items: flex-start;
  margin-bottom: 28px;
}

.featured-title-row h3 {
  margin: 0 0 7px;
  font-size: 24px;
}

.featured-title-row p {
  margin: 0;
  color: #888;
  font-size: 13px;
}

.featured-percentage {
  font-size: 25px;
  font-weight: 700;
}

.featured-amounts {
  justify-content: flex-start;
  align-items: baseline;
  margin-bottom: 13px;
}

.featured-amounts strong {
  font-size: 30px;
}

.featured-amounts span {
  color: #888;
  font-size: 13px;
}

/* Progress Bar */

.progress-track {
  height: 8px;
  overflow: hidden;
  border-radius: 20px;
  background: #ededed;
}

.large-track {
  height: 11px;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #333;
  transition: width 0.3s ease;
}

.progress-labels {
  margin-top: 10px;
  color: #888;
  font-size: 12px;
}

.update-button {
  margin-top: 24px;
}

.success-message {
  margin-top: 20px;
  color: #555;
  font-size: 13px;
  font-weight: 600;
}

/* Milestones */

.milestone-panel {
  padding: 26px 28px;
  border-top: 1px solid #e5e5e5;
  background: #fafafa;
}

.milestone-heading {
  margin-bottom: 24px;
}

.milestone-heading h4 {
  margin: 0 0 6px;
  font-size: 17px;
}

.milestone-heading p {
  margin: 0;
  color: #888;
  font-size: 12px;
}

.milestone-list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.milestone-item {
  display: flex;
  align-items: flex-start;
  gap: 11px;
}

.milestone-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border: 1px solid #ccc;
  border-radius: 50%;
  color: #999;
  font-size: 13px;
}

.milestone-icon.reached {
  border-color: #333;
  background: #333;
  color: white;
}

.milestone-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.milestone-info strong {
  font-size: 12px;
}

.milestone-info > span {
  color: #888;
  font-size: 11px;
}

.milestone-info .reached-label {
  color: #444;
  font-weight: 600;
}

.milestone-info .pending-label {
  color: #999;
}

/* Savings Activity */

.activity-list {
  border-top: 1px solid #e9e9e9;
}

.activity-item {
  justify-content: flex-start;
  padding: 17px 5px;
  border-bottom: 1px solid #e9e9e9;
}

.activity-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #f1f1f1;
  color: #333;
  font-size: 20px;
}

.activity-details {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
}

.activity-details strong {
  font-size: 13px;
}

.activity-details span {
  color: #999;
  font-size: 11px;
}

.activity-amount {
  color: #333;
  font-size: 14px;
}

.empty-activity {
  padding: 30px;
  border: 1px dashed #ddd;
  border-radius: 10px;
  text-align: center;
}

.empty-activity p {
  margin: 0 0 7px;
  font-size: 14px;
  font-weight: 600;
}

.empty-activity span {
  color: #888;
  font-size: 12px;
}

/* Responsive */

@media (max-width: 760px) {
  .overview-section {
    grid-template-columns: repeat(2, 1fr);
  }

  .milestone-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .overview-section,
  .form-content,
  .milestone-list {
    grid-template-columns: 1fr;
  }

  .featured-main,
  .milestone-panel {
    padding: 20px;
  }
}
</style>








