import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus, Pencil, Check, X, AlertTriangle, TrendingUp } from 'lucide-react'
import { CATEGORIES, formatCurrency } from '#/lib/categories'
import { useAppStore } from '#/lib/store'
import type { Budget, CategoryId } from '#/lib/types'
import AddTransactionModal from '#/components/AddTransactionModal'
import BottomNav from '#/components/BottomNav'

export const Route = createFileRoute('/budgets')({ component: Budgets })

// ─── Radial progress SVG ─────────────────────────────────────────────────────

function RadialProgress({
  percent,
  color,
  size = 72,
  strokeWidth = 7,
}: {
  percent: number
  color: string
  size?: number
  strokeWidth?: number
}) {
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  const dash = Math.min(percent / 100, 1) * circumference
  const cx = size / 2
  const cy = size / 2

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="flex-shrink-0 -rotate-90">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--line)" strokeWidth={strokeWidth} />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circumference}`}
        style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1)' }}
      />
    </svg>
  )
}

// ─── Inline budget edit ───────────────────────────────────────────────────────

function BudgetCard({
  budget,
  spent,
  onSave,
}: {
  budget: Budget
  spent: number
  onSave: (category: CategoryId, limit: number) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(String(budget.limit))

  const cat = CATEGORIES[budget.category]
  const pct = budget.limit > 0 ? Math.min((spent / budget.limit) * 100, 100) : 0
  const isOver = spent > budget.limit
  const remaining = budget.limit - spent

  const statusColor = isOver ? '#ef4444' : pct >= 80 ? '#f59e0b' : cat.color

  function commitEdit() {
    const val = parseFloat(draft)
    if (!isNaN(val) && val > 0) {
      onSave(budget.category, val)
    }
    setEditing(false)
  }

  function cancelEdit() {
    setDraft(String(budget.limit))
    setEditing(false)
  }

  return (
    <div
      className="island-shell rise-in overflow-hidden rounded-[1.5rem] p-5 sm:p-6 transition-shadow hover:shadow-lg"
    >
      {/* Top row: icon + name + edit */}
      <div className="mb-4 flex items-start gap-3">
        <div
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl text-xl"
          style={{ background: cat.bg, border: `1px solid ${cat.ring}` }}
        >
          {cat.icon}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-bold text-(--sea-ink) text-base">{cat.label}</p>
          <p className="text-xs text-(--sea-ink-soft)">
            {Math.round(pct)}% of budget used
          </p>
        </div>

        {/* Radial progress */}
        <div className="relative flex-shrink-0">
          <RadialProgress percent={pct} color={statusColor} />
          <span
            className="absolute inset-0 flex items-center justify-center text-[11px] font-bold"
            style={{ color: statusColor }}
          >
            {Math.round(pct)}%
          </span>
        </div>
      </div>

      {/* Linear progress bar */}
      <div
        className="mb-3 h-2 w-full overflow-hidden rounded-full"
        style={{ background: 'var(--line)' }}
      >
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: statusColor }}
        />
      </div>

      {/* Amounts row */}
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-xs text-(--sea-ink-soft) mb-0.5">Spent</p>
          <p
            className="text-xl font-bold tabular-nums"
            style={{ color: isOver ? '#ef4444' : 'var(--sea-ink)' }}
          >
            {formatCurrency(spent)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-(--sea-ink-soft) mb-0.5">Budget</p>
          {editing ? (
            <div className="flex items-center gap-1">
              <span className="text-sm font-bold text-(--sea-ink-soft)">$</span>
              <input
                type="number"
                min="1"
                step="1"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitEdit()
                  if (e.key === 'Escape') cancelEdit()
                }}
                autoFocus
                className="w-24 rounded-lg px-2 py-1 text-right text-base font-bold outline-none tabular-nums transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                style={{
                  background: cat.bg,
                  border: `1.5px solid ${cat.ring}`,
                  color: 'var(--sea-ink)',
                }}
              />
              <button
                onClick={commitEdit}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white transition hover:opacity-80"
                style={{ background: '#22c55e' }}
              >
                <Check size={13} strokeWidth={3} />
              </button>
              <button
                onClick={cancelEdit}
                className="flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-[var(--line)]"
                style={{ color: 'var(--sea-ink-soft)' }}
              >
                <X size={13} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <p className="text-xl font-bold tabular-nums text-(--sea-ink)">
                {formatCurrency(budget.limit)}
              </p>
              <button
                onClick={() => setEditing(true)}
                className="flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-[var(--chip-bg)]"
                aria-label="Edit budget"
              >
                <Pencil size={13} className="text-(--sea-ink-soft)" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Status footer */}
      <div
        className="flex items-center gap-2 rounded-xl px-3 py-2.5"
        style={{
          background: isOver
            ? 'rgba(239,68,68,0.08)'
            : pct >= 80
              ? 'rgba(245,158,11,0.08)'
              : cat.bg,
          border: `1px solid ${isOver ? 'rgba(239,68,68,0.2)' : pct >= 80 ? 'rgba(245,158,11,0.2)' : cat.ring}`,
        }}
      >
        {isOver ? (
          <AlertTriangle size={13} style={{ color: '#ef4444', flexShrink: 0 }} />
        ) : (
          <TrendingUp size={13} style={{ color: statusColor, flexShrink: 0 }} />
        )}
        <p className="text-xs font-semibold" style={{ color: statusColor }}>
          {isOver
            ? `${formatCurrency(Math.abs(remaining))} over budget`
            : `${formatCurrency(remaining)} remaining`}
        </p>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

function Budgets() {
  const [modalOpen, setModalOpen] = useState(false)
  const { transactions, budgets, dispatch } = useAppStore()

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const monthExpenses = transactions.filter((t) => {
    const d = new Date(t.date)
    return t.type === 'expense' && d.getFullYear() === year && d.getMonth() === month
  })

  const spentByCategory = monthExpenses.reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + t.amount
    return acc
  }, {})

  const totalBudgeted = budgets.reduce((s, b) => s + b.limit, 0)
  const totalSpent = budgets.reduce((s, b) => s + (spentByCategory[b.category] ?? 0), 0)
  const overallPct = totalBudgeted > 0 ? Math.min((totalSpent / totalBudgeted) * 100, 100) : 0
  const overBudgetCount = budgets.filter(
    (b) => (spentByCategory[b.category] ?? 0) > b.limit,
  ).length

  function handleSaveBudget(category: CategoryId, limit: number) {
    dispatch({ type: 'SET_BUDGET_LIMIT', payload: { category, limit } })
  }

  // Categories not yet budgeted
  const budgetedIds = new Set(budgets.map((b) => b.category))
  const expenseCategories = Object.values(CATEGORIES).filter(
    (c) => c.type === 'expense' && !budgetedIds.has(c.id),
  )

  function addBudget(catId: CategoryId) {
    dispatch({ type: 'ADD_BUDGET', payload: { category: catId, limit: 200 } })
  }

  return (
    <>
      <main className="page-wrap px-4 pb-28 pt-6 sm:pb-12">
        {/* ── Page header ─────────────────────────────── */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="display-title text-2xl font-bold text-(--sea-ink) sm:text-3xl">
              Budgets
            </h1>
            <p className="text-sm text-(--sea-ink-soft)">{monthLabel}</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="hidden sm:flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-95"
            style={{ background: 'var(--btn-primary)' }}
          >
            <Plus size={15} strokeWidth={2.5} />
            Add Transaction
          </button>
        </div>

        {/* ── Overall summary card ─────────────────────── */}
        <section className="island-shell rise-in mb-6 relative overflow-hidden rounded-[2rem] px-6 py-6 sm:px-8 sm:py-7">
          <p className="island-kicker mb-3">Overall Budget Health</p>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            {/* Left: amounts */}
            <div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-bold tabular-nums text-(--sea-ink)">
                  {formatCurrency(totalSpent)}
                </span>
                <span className="text-base text-(--sea-ink-soft)">
                  of {formatCurrency(totalBudgeted)}
                </span>
              </div>
              {overBudgetCount > 0 ? (
                <p className="text-sm font-medium" style={{ color: '#ef4444' }}>
                  <AlertTriangle size={12} className="mr-1 inline" />
                  {overBudgetCount} categor{overBudgetCount > 1 ? 'ies' : 'y'} over budget
                </p>
              ) : (
                <p className="text-sm font-medium" style={{ color: '#22c55e' }}>
                  All categories within budget
                </p>
              )}
            </div>

            {/* Right: big percent */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <RadialProgress
                  percent={overallPct}
                  color={overBudgetCount > 0 ? '#ef4444' : overallPct >= 80 ? '#f59e0b' : '#4fb8b2'}
                  size={88}
                  strokeWidth={9}
                />
                <span
                  className="absolute inset-0 flex items-center justify-center text-base font-bold text-(--sea-ink)"
                >
                  {Math.round(overallPct)}%
                </span>
              </div>
              <div>
                <p className="text-xs text-(--sea-ink-soft) mb-0.5">Remaining</p>
                <p className="text-lg font-bold tabular-nums text-(--sea-ink)">
                  {formatCurrency(Math.max(totalBudgeted - totalSpent, 0))}
                </p>
              </div>
            </div>
          </div>

          {/* Overall progress bar */}
          <div
            className="mt-4 h-2.5 w-full overflow-hidden rounded-full"
            style={{ background: 'var(--line)' }}
          >
            <div
              className="h-2.5 rounded-full transition-all duration-700"
              style={{
                width: `${overallPct}%`,
                background:
                  overBudgetCount > 0
                    ? 'linear-gradient(90deg, #ef4444, #f97316)'
                    : overallPct >= 80
                      ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
                      : 'linear-gradient(90deg, var(--lagoon), var(--palm))',
              }}
            />
          </div>
        </section>

        {/* ── Budget cards grid ────────────────────────── */}
        <div className="grid gap-4 sm:grid-cols-2">
          {budgets.map((budget, i) => (
            <div
              key={budget.category}
              className="rise-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <BudgetCard
                budget={budget}
                spent={spentByCategory[budget.category] ?? 0}
                onSave={handleSaveBudget}
              />
            </div>
          ))}

          {/* Add category budget */}
          {expenseCategories.length > 0 && (
            <div className="rise-in" style={{ animationDelay: `${budgets.length * 60}ms` }}>
              <div
                className="flex flex-col items-center justify-center gap-3 rounded-[1.5rem] border-2 border-dashed p-8 transition-all hover:bg-[var(--chip-bg)] cursor-pointer"
                style={{ borderColor: 'var(--line)' }}
              >
                <p className="island-kicker">Add Budget</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {expenseCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => addBudget(cat.id as CategoryId)}
                      className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all hover:-translate-y-0.5"
                      style={{
                        background: cat.bg,
                        border: `1px solid ${cat.ring}`,
                        color: cat.color,
                      }}
                    >
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Tips section ─────────────────────────────── */}
        <section className="island-shell rise-in mt-5 rounded-[1.5rem] p-5 sm:p-6">
          <p className="island-kicker mb-3">Smart Insights</p>
          <ul className="flex flex-col gap-3">
            {[
              {
                icon: '💡',
                text: 'You spend 62% of your budget on Housing. Consider if there are ways to reduce fixed costs.',
              },
              {
                icon: '📈',
                text: 'Your Food spending is on track — you have 47% of the budget left for the rest of the month.',
              },
              {
                icon: '🎯',
                text: 'Setting aside 20% of income for savings puts you in a strong position.',
              },
            ].map((tip, i) => (
              <li
                key={i}
                className="flex gap-3 rounded-xl p-3"
                style={{ background: 'var(--chip-bg)', border: '1px solid var(--line)' }}
              >
                <span className="text-lg leading-none flex-shrink-0 mt-0.5">{tip.icon}</span>
                <p className="text-sm text-(--sea-ink-soft) leading-relaxed">{tip.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <AddTransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <BottomNav onAddClick={() => setModalOpen(true)} />
    </>
  )
}
