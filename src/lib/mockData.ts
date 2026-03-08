import type { Transaction, Budget } from './types'

export const mockTransactions: Transaction[] = [
  // March 2026 — Income
  { id: 't1', amount: 3500, type: 'income', category: 'salary', description: 'Monthly Salary', date: '2026-03-01' },
  { id: 't2', amount: 850, type: 'income', category: 'freelance', description: 'Design Project — Acme Corp', date: '2026-03-05' },
  { id: 't3', amount: 120, type: 'income', category: 'other', description: 'Interest Income', date: '2026-03-10' },

  // March 2026 — Housing
  { id: 't4', amount: 1200, type: 'expense', category: 'housing', description: 'Monthly Rent', date: '2026-03-02' },
  { id: 't5', amount: 85, type: 'expense', category: 'housing', description: 'Electricity Bill', date: '2026-03-08' },

  // March 2026 — Food
  { id: 't6', amount: 124.5, type: 'expense', category: 'food', description: 'Grocery Shopping', date: '2026-03-03' },
  { id: 't7', amount: 45.8, type: 'expense', category: 'food', description: 'Restaurant — Dinner', date: '2026-03-06' },
  { id: 't8', amount: 22.4, type: 'expense', category: 'food', description: 'Lunch at Cafe Bloom', date: '2026-03-07' },

  // March 2026 — Transport
  { id: 't9', amount: 68, type: 'expense', category: 'transport', description: 'Monthly Bus Pass', date: '2026-03-01' },
  { id: 't10', amount: 32.5, type: 'expense', category: 'transport', description: 'Uber Rides', date: '2026-03-09' },

  // March 2026 — Entertainment
  { id: 't11', amount: 15.99, type: 'expense', category: 'entertainment', description: 'Netflix Subscription', date: '2026-03-04' },
  { id: 't12', amount: 89, type: 'expense', category: 'entertainment', description: 'Concert Tickets', date: '2026-03-11' },

  // March 2026 — Healthcare
  { id: 't13', amount: 55, type: 'expense', category: 'healthcare', description: 'Pharmacy', date: '2026-03-07' },

  // March 2026 — Shopping
  { id: 't14', amount: 156.3, type: 'expense', category: 'shopping', description: 'Clothing & Accessories', date: '2026-03-10' },
  { id: 't15', amount: 43.2, type: 'expense', category: 'shopping', description: 'Home Essentials', date: '2026-03-05' },

  // February 2026 — Income
  { id: 't16', amount: 3500, type: 'income', category: 'salary', description: 'Monthly Salary', date: '2026-02-01' },
  { id: 't17', amount: 400, type: 'income', category: 'freelance', description: 'UI Consultation', date: '2026-02-14' },

  // February 2026 — Expenses
  { id: 't18', amount: 1200, type: 'expense', category: 'housing', description: 'Monthly Rent', date: '2026-02-02' },
  { id: 't19', amount: 92, type: 'expense', category: 'housing', description: 'Water & Gas Bill', date: '2026-02-10' },
  { id: 't20', amount: 210.8, type: 'expense', category: 'food', description: 'Groceries', date: '2026-02-08' },
  { id: 't21', amount: 88, type: 'expense', category: 'food', description: 'Dining Out', date: '2026-02-20' },
  { id: 't22', amount: 68, type: 'expense', category: 'transport', description: 'Monthly Bus Pass', date: '2026-02-01' },
  { id: 't23', amount: 19.99, type: 'expense', category: 'entertainment', description: 'Spotify + Netflix', date: '2026-02-04' },
  { id: 't24', amount: 120, type: 'expense', category: 'entertainment', description: 'Weekend Trip', date: '2026-02-22' },
  { id: 't25', amount: 35, type: 'expense', category: 'healthcare', description: 'Doctor Visit', date: '2026-02-15' },
  { id: 't26', amount: 220, type: 'expense', category: 'shopping', description: 'Electronics Accessories', date: '2026-02-18' },

  // January 2026 — Income
  { id: 't27', amount: 3500, type: 'income', category: 'salary', description: 'Monthly Salary', date: '2026-01-01' },

  // January 2026 — Expenses
  { id: 't28', amount: 1200, type: 'expense', category: 'housing', description: 'Monthly Rent', date: '2026-01-03' },
  { id: 't29', amount: 175, type: 'expense', category: 'food', description: 'Groceries & Dining', date: '2026-01-12' },
  { id: 't30', amount: 68, type: 'expense', category: 'transport', description: 'Monthly Bus Pass', date: '2026-01-01' },
  { id: 't31', amount: 75, type: 'expense', category: 'entertainment', description: 'New Year Celebrations', date: '2026-01-05' },
  { id: 't32', amount: 310, type: 'expense', category: 'shopping', description: 'January Sales Haul', date: '2026-01-08' },
]

export const mockBudgets: Budget[] = [
  { category: 'housing', limit: 1500 },
  { category: 'food', limit: 400 },
  { category: 'transport', limit: 150 },
  { category: 'entertainment', limit: 200 },
  { category: 'healthcare', limit: 100 },
  { category: 'shopping', limit: 300 },
]
