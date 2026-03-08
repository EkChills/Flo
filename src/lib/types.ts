export type TransactionType = 'income' | 'expense'

export type CategoryId =
  | 'housing'
  | 'food'
  | 'transport'
  | 'entertainment'
  | 'healthcare'
  | 'shopping'
  | 'salary'
  | 'freelance'
  | 'other'

export interface Transaction {
  id: string
  amount: number
  type: TransactionType
  category: CategoryId
  description: string
  date: string // ISO date string e.g. "2026-03-07"
}

export interface Budget {
  category: CategoryId
  limit: number
}

export interface CategoryConfig {
  id: CategoryId
  label: string
  icon: string
  color: string
  bg: string
  ring: string
  type: 'expense' | 'income' | 'both'
}