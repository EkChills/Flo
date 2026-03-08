import React, { createContext, useContext, useEffect, useReducer } from 'react'
import { appReducer } from './reducer'
import type { AppAction, AppState } from './reducer'
import { useLocalStorage } from './useLocalStorage'
import { mockTransactions, mockBudgets } from './mockData'
import type { Transaction, Budget } from './types'

// ─── Context shape ────────────────────────────────────────────────────────────

interface AppContextValue extends AppState {
  dispatch: (action: AppAction) => void
}

const AppContext = createContext<AppContextValue>({
  transactions: [],
  budgets: [],
  dispatch: () => {},
})

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  // useLocalStorage handles the initial hydration from localStorage.
  // JSON.parse(null) returns null when the key is absent, so fall back to mock data.
  const { state: storedTx, setState: saveTx } = useLocalStorage('flo:transactions', mockTransactions)
  const { state: storedBudgets, setState: saveBudgets } = useLocalStorage('flo:budgets', mockBudgets)

  const [state, dispatch] = useReducer(
    appReducer,
    undefined,
    (): AppState => ({
      transactions: Array.isArray(storedTx) ? (storedTx as Transaction[]) : mockTransactions,
      budgets: Array.isArray(storedBudgets) ? (storedBudgets as Budget[]) : mockBudgets,
    }),
  )

  // Sync both slices to localStorage whenever either changes.
  useEffect(() => {
    saveTx(state.transactions)
    saveBudgets(state.budgets)
  }, [state.transactions, state.budgets])

  return (
    <AppContext.Provider value={{ ...state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAppStore() {
  return useContext(AppContext)
}
