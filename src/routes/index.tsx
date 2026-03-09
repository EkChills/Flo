import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { TrendingUp, TrendingDown, ArrowRight, Plus } from 'lucide-react'
import { CATEGORIES, formatCurrency, formatDate } from '#/lib/categories'
import { useAppStore } from '#/lib/store'
import AddTransactionModal from '#/components/AddTransactionModal'
import BottomNav from '#/components/BottomNav'

export const Route = createFileRoute('/')({ component: Dashboard })

// ─── Helpers ────────────────────────────────────────────────────────────────

function getMonthTransactions(transactions: ReturnType<typeof useAppStore>['transactions'], year: number, month: number) {
  return transactions.filter((t) => {
    const d = new Date(t.date)
    return d.getFullYear() === year && d.getMonth() === month
  })
}

function DonutChart({
  segments,
}: {
  segments: { label: string; value: number; color: string; percent: number }[]
}) {
  const r = 68
  const cx = 100
  const cy = 100
  const circumference = 2 * Math.PI * r
  const GAP = 3 // degrees gap between segments

  let cumulative = 0
  const drawn = segments.map((seg) => {
    const adjustedPercent = Math.max(seg.percent - (GAP / 360) * 100, 0)
    const dashLen = (adjustedPercent / 100) * circumference
    const startAngle = (cumulative / 100) * 360 - 90
    cumulative += seg.percent
    return { ...seg, dashLen, startAngle }
  })

  return (
    <svg viewBox="0 0 200 200" className="w-full" aria-hidden="true">
      {/* Background track */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--line)" strokeWidth={22} />
      {drawn.map((seg, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={seg.color}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={`${seg.dashLen} ${circumference}`}
          transform={`rotate(${seg.startAngle}, ${cx}, ${cy})`}
          style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1)' }}
        />
      ))}
      {/* Center hole */}
      <circle cx={cx} cy={cy} r={52} fill="var(--surface-strong)" />
    </svg>
  )
}

// ─── Main component ──────────────────────────────────────────────────────────

function Dashboard() {
  const [modalOpen, setModalOpen] = useState(false)
  const { transactions, budgets } = useAppStore()

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  const monthTx = getMonthTransactions(transactions, year, month)
  const totalIncome = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpenses = monthTx
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)
  const netBalance = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? Math.round((netBalance / totalIncome) * 100) : 0

  // Spending by category
  const expenseTx = monthTx.filter((t) => t.type === 'expense')
  const spendingByCategory = Object.entries(
    expenseTx.reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + t.amount
      return acc
    }, {}),
  )
    .map(([cat, value]) => ({
      cat,
      value,
      config: CATEGORIES[cat as keyof typeof CATEGORIES],
      percent: totalExpenses > 0 ? (value / totalExpenses) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value)

  const donutSegments = spendingByCategory.map((s) => ({
    label: s.config.label,
    value: s.value,
    color: s.config.color,
    percent: s.percent,
  }))

  // Budget overview
  const budgetItems = budgets.map((b) => {
    const spent = expenseTx
      .filter((t) => t.category === b.category)
      .reduce((s, t) => s + t.amount, 0)
    const pct = Math.min((spent / b.limit) * 100, 100)
    const isOver = spent > b.limit
    return { ...b, spent, pct, isOver, config: CATEGORIES[b.category] }
  })

  // Recent transactions (last 5)
  const recent = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <>
      <main className="page-wrap px-4 pb-28 pt-6 sm:pb-12">
        {/* ── Hero balance card ────────────────────────── */}
        <section
          className="island-shell rise-in relative mb-5 overflow-hidden rounded-[2rem] px-6 py-7 sm:px-8 sm:py-8"
          style={{ animationDelay: '0ms' }}
        >
          <p className="island-kicker mb-1">{monthLabel}</p>

          <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-(--sea-ink-soft) mb-0.5">Net Balance</p>
              <h1 className="display-title text-4xl font-bold tracking-tight text-(--sea-ink) sm:text-5xl">
                {formatCurrency(netBalance)}
              </h1>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="hidden sm:flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-95"
              style={{ background: 'var(--btn-primary)' }}
            >
              <Plus size={16} strokeWidth={2.5} />
              Add Transaction
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              {
                label: 'Income',
                value: totalIncome,
                icon: TrendingUp,
                color: '#22c55e',
                bg: 'rgba(34,197,94,0.1)',
              },
              {
                label: 'Expenses',
                value: totalExpenses,
                icon: TrendingDown,
                color: '#ec4899',
                bg: 'rgba(236,72,153,0.1)',
              },
              {
                label: 'Saved',
                value: null,
                display: `${savingsRate}%`,
                icon: null,
                color: '#4fb8b2',
                bg: 'rgba(79,184,178,0.1)',
              },
            ].map(({ label, value, display, icon: Icon, color, bg }) => (
              <div
                key={label}
                className="flex flex-col rounded-2xl p-2.5 sm:p-4"
                style={{ background: bg, border: `1px solid ${color}22` }}
              >
                {Icon && (
                  <Icon size={13} strokeWidth={2} style={{ color }} className="mb-1.5" />
                )}
                <p className="text-[10px] font-semibold text-(--sea-ink-soft) mb-0.5 leading-tight">{label}</p>
                <p className="text-xs font-bold tabular-nums sm:text-sm truncate" style={{ color }}>
                  {display ?? formatCurrency(value!)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Middle grid: chart + budgets ─────────────── */}
        <div className="mb-5 grid gap-5 sm:grid-cols-2">
          {/* Spending donut chart */}
          <section
            className="island-shell rise-in rounded-3xl p-5 sm:p-6"
            style={{ animationDelay: '80ms' }}
          >
            <p className="island-kicker mb-3">Spending by Category</p>
            <div className="flex items-center gap-4">
              <div className="w-28 shrink-0 sm:w-32">
                <DonutChart segments={donutSegments} />
              </div>
              <ul className="flex flex-1 flex-col gap-2">
                {spendingByCategory.slice(0, 5).map(({ cat, config, percent }) => (
                  <li key={cat} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: config.color }}
                      />
                      <span className="truncate text-xs font-medium text-(--sea-ink-soft)">
                        {config.label}
                      </span>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-xs font-bold text-(--sea-ink) tabular-nums">
                        {Math.round(percent)}%
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Budget overview */}
          <section
            className="island-shell rise-in rounded-3xl p-5 sm:p-6"
            style={{ animationDelay: '130ms' }}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="island-kicker">Budget Status</p>
              <Link
                to="/budgets"
                className="text-xs font-semibold text-(--lagoon-deep) no-underline transition hover:opacity-70"
              >
                See all
              </Link>
            </div>
            <ul className="flex flex-col gap-3">
              {budgetItems.slice(0, 4).map(({ category, spent, limit, pct, isOver, config }) => (
                <li key={category}>
                  <div className="mb-1 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm leading-none">{config.icon}</span>
                      <span className="text-xs font-semibold text-(--sea-ink)">{config.label}</span>
                    </div>
                    <span
                      className="text-[11px] font-bold tabular-nums"
                      style={{ color: isOver ? '#ef4444' : 'var(--sea-ink-soft)' }}
                    >
                      {formatCurrency(spent)} / {formatCurrency(limit)}
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ background: 'var(--line)' }}
                  >
                    <div
                      className="h-1.5 rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: isOver ? '#ef4444' : config.color,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* ── Recent transactions ───────────────────────── */}
        <section
          className="island-shell rise-in rounded-3xl p-5 sm:p-6"
          style={{ animationDelay: '200ms' }}
        >
          <div className="mb-4 flex items-center justify-between">
            <p className="island-kicker">Recent Transactions</p>
            <Link
              to="/transactions"
              className="flex items-center gap-1 text-xs font-semibold text-(--lagoon-deep) no-underline transition hover:opacity-70"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>

          <ul className="flex flex-col divide-y divide-(--line)">
            {recent.map((tx) => {
              const cat = CATEGORIES[tx.category]
              const isIncome = tx.type === 'income'
              return (
                <li key={tx.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
                    style={{ background: cat.bg, border: `1px solid ${cat.ring}` }}
                  >
                    {cat.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-(--sea-ink)">
                      {tx.description}
                    </p>
                    <p className="text-xs text-(--sea-ink-soft)">
                      {cat.label} · {formatDate(tx.date)}
                    </p>
                  </div>
                  <p
                    className="shrink-0 text-sm font-bold tabular-nums"
                    style={{ color: isIncome ? '#22c55e' : '#ef4444' }}
                  >
                    {isIncome ? '+' : '−'}{formatCurrency(tx.amount)}
                  </p>
                </li>
              )
            })}
          </ul>
        </section>
      </main>

      <AddTransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <BottomNav onAddClick={() => setModalOpen(true)} />
    </>
  )
}
