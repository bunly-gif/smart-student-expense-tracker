export interface Transaction {
  id: string
  type: 'income' | 'expense'
  description: string
  amount: number
  category: string
  date: string
  notes: string
}

export type CreateTransaction = Omit<Transaction, 'id'>