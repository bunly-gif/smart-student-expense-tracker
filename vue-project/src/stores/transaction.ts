
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Transaction, CreateTransaction } from '@/types/transaction'
import { transactionService } from '@/services/transactionService'

export const useTransactionStore = defineStore('transactions', () => {
  const transactions = ref<Transaction[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Get all transactions
  async function fetchTransactions() {
    loading.value = true
    error.value = null

    try {
      transactions.value = await transactionService.getAll()
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Something went wrong.'
    } finally {
      loading.value = false
    }
  }

  // Add a new transaction
  async function addTransaction(transaction: CreateTransaction) {
    error.value = null

    try {
      const newTransaction = await transactionService.create(transaction)
      transactions.value.unshift(newTransaction)
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to add transaction.'
      throw err
    }
  }


  async function updateTransaction(
    id: string,
    transaction: CreateTransaction,
  ) {
    error.value = null

    try {
      const updatedTransaction = await transactionService.update(
        id,
        transaction,
      )

      const index = transactions.value.findIndex(
        (item) => item.id === id,
      )

      if (index !== -1) {
        transactions.value[index] = updatedTransaction
      }
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to update transaction.'
      throw err
    }
  }

  // Delete a transaction
  async function removeTransaction(id: string) {
    error.value = null

    try {
      await transactionService.delete(id)
      transactions.value = transactions.value.filter(
        (transaction) => transaction.id !== id,
      )
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to delete transaction.'
      throw err
    }
  }

  return {
  transactions,
  loading,
  error,
  fetchTransactions,
  addTransaction,
  updateTransaction,
  removeTransaction,
  }
})
