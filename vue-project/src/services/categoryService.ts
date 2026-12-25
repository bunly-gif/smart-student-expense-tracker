
import { apiRequest } from './api'

export interface Category {
  id: number
  name: string
  type: 'INCOME' | 'EXPENSE'
  icon: string | null
  isDefault: boolean
}

export const categoryService = {
  getAll() {
    return apiRequest<Category[]>('/categories')
  },
}
