import type { CategoryId } from './types'

export interface CategoryConfig {
  id: CategoryId
  label: string
  icon: string
  color: string
  bg: string
  ring: string
  type: 'expense' | 'income' | 'both'
}

export const CATEGORIES: Record<CategoryId, CategoryConfig> = {
  housing: {
    id: 'housing',
    label: 'Housing',
    icon: '🏠',
    color: '#4fb8b2',
    bg: 'rgba(79,184,178,0.12)',
    ring: 'rgba(79,184,178,0.3)',
    type: 'expense',
  },
  food: {
    id: 'food',
    label: 'Food & Dining',
    icon: '🍽️',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.12)',
    ring: 'rgba(245,158,11,0.3)',
    type: 'expense',
  },
  transport: {
    id: 'transport',
    label: 'Transport',
    icon: '🚗',
    color: '#6366f1',
    bg: 'rgba(99,102,241,0.12)',
    ring: 'rgba(99,102,241,0.3)',
    type: 'expense',
  },
  entertainment: {
    id: 'entertainment',
    label: 'Entertainment',
    icon: '🎭',
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.12)',
    ring: 'rgba(236,72,153,0.3)',
    type: 'expense',
  },
  healthcare: {
    id: 'healthcare',
    label: 'Healthcare',
    icon: '🏥',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.12)',
    ring: 'rgba(16,185,129,0.3)',
    type: 'expense',
  },
  shopping: {
    id: 'shopping',
    label: 'Shopping',
    icon: '🛍️',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.12)',
    ring: 'rgba(139,92,246,0.3)',
    type: 'expense',
  },
  salary: {
    id: 'salary',
    label: 'Salary',
    icon: '💰',
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.12)',
    ring: 'rgba(34,197,94,0.3)',
    type: 'income',
  },
  freelance: {
    id: 'freelance',
    label: 'Freelance',
    icon: '💼',
    color: '#0ea5e9',
    bg: 'rgba(14,165,233,0.12)',
    ring: 'rgba(14,165,233,0.3)',
    type: 'income',
  },
  other: {
    id: 'other',
    label: 'Other',
    icon: '📦',
    color: '#94a3b8',
    bg: 'rgba(148,163,184,0.12)',
    ring: 'rgba(148,163,184,0.3)',
    type: 'both',
  },
}

export const EXPENSE_CATEGORIES: CategoryConfig[] = Object.values(CATEGORIES).filter(
  (c) => c.type === 'expense' || c.type === 'both',
)

export const INCOME_CATEGORIES: CategoryConfig[] = Object.values(CATEGORIES).filter(
  (c) => c.type === 'income' || c.type === 'both',
)

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function formatMonth(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}
