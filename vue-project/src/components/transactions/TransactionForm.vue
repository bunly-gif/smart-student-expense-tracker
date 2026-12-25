

<script setup lang="ts">
import { reactive, ref, computed, onMounted, watch } from 'vue'
import type { CreateTransaction } from '@/types/transaction'
import { categoryService } from '@/services/categoryService'
import type { Category } from '@/services/categoryService'

type TransactionFormSubmission = CreateTransaction & {
  categoryId: number
}

const props = defineProps<{
  initialTransaction?: CreateTransaction
}>()

const emit = defineEmits<{
  submit: [transaction: TransactionFormSubmission]
}>()

const categories = ref<Category[]>([])
const loadingCategories = ref(false)
const categoryError = ref('')

const form = reactive({
  type: props.initialTransaction?.type ?? 'expense',
  description: props.initialTransaction?.description ?? '',
  amount: props.initialTransaction?.amount?.toString() ?? '',
  category: props.initialTransaction?.category ?? '',
  categoryId: '',
  date: props.initialTransaction?.date ?? '',
  notes: props.initialTransaction?.notes ?? '',
})

const errors = reactive({
  description: '',
  amount: '',
  category: '',
  date: '',
})

const filteredCategories = computed(() => {
  const backendType = form.type === 'income' ? 'INCOME' : 'EXPENSE'

  return categories.value.filter(category => category.type === backendType)
})

async function loadCategories() {
  loadingCategories.value = true
  categoryError.value = ''

  try {
    categories.value = await categoryService.getAll()

    if (props.initialTransaction?.category) {
      const existing = categories.value.find(
        category => category.name === props.initialTransaction?.category
          && category.type === (form.type === 'income' ? 'INCOME' : 'EXPENSE'),
      )

      if (existing) {
        form.categoryId = String(existing.id)
      }
    }
  } catch (error) {
    categoryError.value = 'Unable to load categories. Please try again.'
    console.error('Failed to load categories:', error)
  } finally {
    loadingCategories.value = false
  }
}

onMounted(loadCategories)

watch(() => form.type, () => {
  form.category = ''
  form.categoryId = ''
  errors.category = ''
})

watch(() => form.categoryId, (id) => {
  const selected = categories.value.find(category => category.id === Number(id))
  form.category = selected?.name ?? ''
})

function validateForm(): boolean {
  errors.description = ''
  errors.amount = ''
  errors.category = ''
  errors.date = ''

  if (!form.description.trim()) {
    errors.description = 'Description is required.'
  }

  if (
    !form.amount ||
    !Number.isFinite(Number(form.amount)) ||
    Number(form.amount) <= 0
  ) {
    errors.amount = 'Amount must be greater than zero.'
  }

  if (!form.categoryId) {
    errors.category = 'Please select a category.'
  }

  if (!form.date) {
    errors.date = 'Please select a date.'
  }

  return !Object.values(errors).some(error => error !== '')
}

function handleSubmit() {
  if (!validateForm()) return

  emit('submit', {
    type: form.type,
    description: form.description.trim(),
    amount: Number(form.amount),
    category: form.category,
    categoryId: Number(form.categoryId),
    date: form.date,
    notes: form.notes.trim(),
  })
}
</script>

<template>
  <form class="transaction-form" @submit.prevent="handleSubmit" novalidate>
    <div class="form-grid">
      <div class="form-field">
        <label for="transaction-type">Transaction Type</label>
        <select id="transaction-type" v-model="form.type">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>

      <div class="form-field">
        <label for="description">Description</label>
        <input
          id="description"
          v-model="form.description"
          type="text"
          placeholder="e.g. Lunch"
        />
        <p v-if="errors.description" class="error">
          {{ errors.description }}
        </p>
      </div>

      <div class="form-field">
        <label for="amount">Amount (USD)</label>
        <input
          id="amount"
          v-model="form.amount"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="e.g. 3.50"
        />
        <p v-if="errors.amount" class="error">
          {{ errors.amount }}
        </p>
      </div>

      <div class="form-field">
        <label for="category">Category</label>
        <select
          id="category"
          v-model="form.categoryId"
          :disabled="loadingCategories || !!categoryError"
        >
          <option value="">
            {{ loadingCategories ? 'Loading categories...' : 'Select category' }}
          </option>

          <option
            v-for="category in filteredCategories"
            :key="category.id"
            :value="String(category.id)"
          >
            {{ category.name }}
          </option>
        </select>

        <p v-if="categoryError" class="error">{{ categoryError }}</p>
        <p v-if="errors.category" class="error">
          {{ errors.category }}
        </p>
      </div>

      <div class="form-field">
        <label for="date">Date</label>
        <input id="date" v-model="form.date" type="date" />
        <p v-if="errors.date" class="error">
          {{ errors.date }}
        </p>
      </div>

      <div class="form-field full-width">
        <label for="notes">Notes <span>(Optional)</span></label>
        <textarea
          id="notes"
          v-model="form.notes"
          rows="3"
          placeholder="Add any additional notes..."
        ></textarea>
      </div>
    </div>

    <div class="form-actions">
      <button type="submit" class="save-button">
        {{ props.initialTransaction ? 'Update Transaction' : 'Save Transaction' }}
      </button>
    </div>
  </form>
</template>


<style scoped>
.transaction-form {
  width: 100%;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.form-field label {
  color: #444;
  font-size: 14px;
  font-weight: 600;
}

.form-field label span {
  color: #888;
  font-weight: 400;
}

.form-field input,
.form-field select,
.form-field textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 44px;
  padding: 12px 14px;
  border: 1px solid #ccc;
  border-radius: 8px;
  background-color: #fff;
  color: #333;
  font-family: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

/* Dropdown arrow positioning */
.form-field select {
  padding-right: 44px;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23555' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 16px center;
  background-size: 14px;
  cursor: pointer;
}

.form-field input:focus,
.form-field select:focus,
.form-field textarea:focus {
  border-color: #555;
}

.form-field textarea {
  resize: vertical;
  min-height: 85px;
}

.full-width {
  grid-column: 1 / -1;
}

.error {
  margin: 0;
  color: #b00020;
  font-size: 13px;
}

.form-actions {
  display: flex;
  justify-content: flex-start;
  margin-top: 22px;
}

.save-button {
  padding: 12px 22px;
  border: 1px solid #333;
  border-radius: 25px;
  background: #333;
  color: white;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.save-button:hover {
  background: #555;
}

.success-message {
  margin: 14px 0 0;
  color: #36734a;
  font-size: 14px;
}

@media (max-width: 600px) {
  .form-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .full-width {
    grid-column: auto;
  }

  .save-button {
    width: 100%;
  }
}
</style>
