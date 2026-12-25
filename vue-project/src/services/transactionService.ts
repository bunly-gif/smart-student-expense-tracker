
import { apiRequest } from './api'
import type { Transaction, CreateTransaction } from '@/types/transaction'

interface BackendTransaction {
  id: number
  description: string
  notes: string | null
  amount: number | string
  type: 'INCOME' | 'EXPENSE'
  date: string
  allocations: {
    amount: number | string
    category: {
      name: string
    }
  }[]
}

interface TransactionSubmission extends CreateTransaction {
  categoryId: number
}

function mapTransaction(data: BackendTransaction): Transaction {
  return {
    id: String(data.id),
    description: data.description,
    amount: Number(data.amount),
    type: data.type === 'INCOME' ? 'income' : 'expense',
    date: data.date.slice(0, 10),
    category: data.allocations.map(a => a.category.name).join(', '),
    notes: data.notes ?? '',
  }
}

function toBackendPayload(transaction: TransactionSubmission) {
  return {
    description: transaction.description,
    notes: transaction.notes,
    amount: transaction.amount,
    type: transaction.type === 'income' ? 'INCOME' : 'EXPENSE',
    date: new Date(`${transaction.date}T00:00:00.000Z`).toISOString(),
    allocations: [
      {
        categoryId: transaction.categoryId,
        amount: transaction.amount,
      },
    ],
  }
}

export const transactionService = {
  async getAll(): Promise<Transaction[]> {
    const data = await apiRequest<BackendTransaction[]>('/transactions')
    return data.map(mapTransaction)
  },

  async getById(id: string): Promise<Transaction> {
    const data = await apiRequest<BackendTransaction>(`/transactions/${id}`)
    return mapTransaction(data)
  },

  async create(transaction: TransactionSubmission): Promise<Transaction> {
    const data = await apiRequest<BackendTransaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(toBackendPayload(transaction)),
    })

    return mapTransaction(data)
  },

  async update(
    id: string,
    transaction: TransactionSubmission,
  ): Promise<Transaction> {
    const data = await apiRequest<BackendTransaction>(`/transactions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(toBackendPayload(transaction)),
    })

    return mapTransaction(data)
  },

  async delete(id: string): Promise<void> {
    await apiRequest<void>(`/transactions/${id}`, {
      method: 'DELETE',
    })
  },
}
