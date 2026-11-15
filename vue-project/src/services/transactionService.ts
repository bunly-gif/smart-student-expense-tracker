
import type { Transaction, CreateTransaction } from '@/types/transaction'

const API_URL = 'http://localhost:3001/transactions'

export const transactionService = {
  async getAll(): Promise<Transaction[]> {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error('Failed to fetch transactions.')
    }

    return response.json() as Promise<Transaction[]>
  },

  async getById(id: string): Promise<Transaction> {
    const response = await fetch(`${API_URL}/${id}`)

    if (!response.ok) {
      throw new Error('Transaction not found.')
    }

    return response.json() as Promise<Transaction>
  },

  async create(transaction: CreateTransaction): Promise<Transaction> {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transaction),
    })

    if (!response.ok) {
      throw new Error('Failed to create transaction.')
    }

    return response.json() as Promise<Transaction>
  },


  async update(
    id: string,
    transaction: CreateTransaction,
  ): Promise<Transaction> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transaction),
    })

    if (!response.ok) {
      throw new Error('Failed to update transaction.')
    }

    return response.json() as Promise<Transaction>
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    })

    if (!response.ok) {
      throw new Error('Failed to delete transaction.')
    }
  },
}
