'use client'
import { useState, useEffect } from 'react'
import { X, Check } from 'lucide-react'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '#/lib/categories'
import { useAppStore } from '#/lib/store'
import type { TransactionType, CategoryId } from '#/lib/types'

interface AddTransactionModalProps {
  open: boolean
  onClose: () => void
}

export default function AddTransactionModal({ open, onClose }: AddTransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<CategoryId>('food')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [submitted, setSubmitted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => setVisible(true))
    } else {
      setVisible(false)
    }
  }, [open])

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setType('expense')
        setAmount('')
        setCategory('food')
        setDescription('')
        setDate(new Date().toISOString().slice(0, 10))
        setSubmitted(false)
      }, 350)
      return () => clearTimeout(t)
    }
  }, [open])

  useEffect(() => {
    setCategory(type === 'income' ? 'salary' : 'food')
  }, [type])

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const { dispatch } = useAppStore()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = Number(amount)
    if (!amount || parsed <= 0) return

    dispatch({
      type: 'ADD_TRANSACTION',
      payload: { amount: parsed, type, category, description, date },
    })

    setSubmitted(true)
    // Brief "Saved!" flash, then close
    requestAnimationFrame(() => setTimeout(onClose, 600))
  }

  if (!open && !visible) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        style={{ opacity: visible ? 1 : 0 }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="relative z-10 w-full max-w-md overflow-hidden rounded-t-[2rem] sm:rounded-[2rem] shadow-xl transition-all duration-300 ease-out"
        style={{
          background: 'var(--surface-strong)',
          border: '1px solid var(--line)',
          transform: visible ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.97)',
          opacity: visible ? 1 : 0,
        }}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full" style={{ background: 'var(--line)' }} />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-4 pb-2 sm:pt-6">
          <div>
            <p className="island-kicker mb-0.5">New Transaction</p>
            <h2 className="text-lg font-bold" style={{ color: 'var(--sea-ink)' }}>
              {type === 'income' ? 'Add Income' : 'Add Expense'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl transition"
            style={{ color: 'var(--sea-ink-soft)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--line)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-8 pt-2">
          {/* Type toggle — solid neutral pill */}
          <div
            className="mb-5 flex rounded-xl p-1"
            style={{ background: 'var(--line)' }}
          >
            {(['expense', 'income'] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className="flex-1 rounded-[10px] py-2 text-sm font-semibold transition-all duration-150"
                style={
                  type === t
                    ? {
                        background: 'var(--surface-strong)',
                        color: 'var(--sea-ink)',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                      }
                    : { color: 'var(--sea-ink-soft)' }
                }
              >
                {t === 'income' ? '+ Income' : '− Expense'}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div className="mb-5">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--sea-ink-soft)' }}>
              Amount
            </label>
            <div
              className="flex items-center gap-2 rounded-xl px-4 py-3.5 transition-colors duration-150"
              style={{
                background: 'var(--chip-bg)',
                border: '1.5px solid var(--line)',
              }}
              onFocusCapture={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--lagoon)')}
              onBlurCapture={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--line)')}
            >
              <span className="text-2xl font-bold" style={{ color: 'var(--sea-ink-soft)' }}>$</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="flex-1 bg-transparent text-2xl font-bold tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                style={{ color: 'var(--sea-ink)' }}
                required
                autoFocus
              />
            </div>
          </div>

          {/* Category */}
          <div className="mb-5">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--sea-ink-soft)' }}>
              Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => {
                const selected = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className="flex flex-col items-center gap-1.5 rounded-xl py-3 text-center transition-all duration-150"
                    style={{
                      background: selected ? cat.bg : 'transparent',
                      border: `1.5px solid ${selected ? cat.color : 'var(--line)'}`,
                    }}
                  >
                    <span className="text-xl leading-none">{cat.icon}</span>
                    <span
                      className="text-[11px] font-semibold leading-tight"
                      style={{ color: selected ? cat.color : 'var(--sea-ink-soft)' }}
                    >
                      {cat.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--sea-ink-soft)' }}>
              Description
            </label>
            <input
              type="text"
              placeholder="What was this for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors duration-150"
              style={{
                background: 'var(--chip-bg)',
                border: '1.5px solid var(--line)',
                color: 'var(--sea-ink)',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--lagoon)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--line)')}
            />
          </div>

          {/* Date */}
          <div className="mb-6">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--sea-ink-soft)' }}>
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors duration-150"
              style={{
                background: 'var(--chip-bg)',
                border: '1.5px solid var(--line)',
                color: 'var(--sea-ink)',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--lagoon)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--line)')}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitted}
            className="w-full rounded-xl py-3.5 text-sm font-bold text-white transition-all duration-200 active:scale-[0.98] disabled:opacity-70"
            style={{
              background: submitted ? '#22c55e' : 'var(--btn-primary)',
            }}
          >
            {submitted ? (
              <span className="flex items-center justify-center gap-2">
                <Check size={16} strokeWidth={3} />
                Saved!
              </span>
            ) : (
              `Save ${type === 'income' ? 'Income' : 'Expense'}`
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
