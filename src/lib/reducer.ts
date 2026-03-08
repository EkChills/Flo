import type { Transaction, Budget, CategoryId } from './types'

export interface AppState {
  transactions: Transaction[]
  budgets: Budget[]
}

export type AppAction =
  | { type: 'ADD_TRANSACTION'; payload: Omit<Transaction, 'id'> }
  | { type: 'DELETE_TRANSACTION'; payload: { id: string } }
  | { type: 'SET_BUDGET_LIMIT'; payload: { category: CategoryId; limit: number } }
  | { type: 'ADD_BUDGET'; payload: { category: CategoryId; limit: number } }
  | { type: 'REMOVE_BUDGET'; payload: { category: CategoryId } }

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [
          { ...action.payload, id: `t${Date.now()}` },
          ...state.transactions,
        ],
      }

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload.id),
      }

    case 'SET_BUDGET_LIMIT':
      return {
        ...state,
        budgets: state.budgets.map((b) =>
          b.category === action.payload.category
            ? { ...b, limit: action.payload.limit }
            : b,
        ),
      }

    case 'ADD_BUDGET':
      return {
        ...state,
        budgets: [
          ...state.budgets,
          { category: action.payload.category, limit: action.payload.limit },
        ],
      }

    case 'REMOVE_BUDGET':
      return {
        ...state,
        budgets: state.budgets.filter((b) => b.category !== action.payload.category),
      }

    default:
      return state
  }
}
