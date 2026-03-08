import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import { Search, SlidersHorizontal, Plus, ChevronDown, X } from 'lucide-react'
import { CATEGORIES, formatCurrency, formatDate } from '#/lib/categories'
import { useAppStore } from '#/lib/store'
import type { TransactionType, CategoryId } from '#/lib/types'
import AddTransactionModal from '#/components/AddTransactionModal'
import BottomNav from '#/components/BottomNav'

export const Route = createFileRoute('/transactions')({ component: Transactions })

type FilterType = 'all' | TransactionType

function Transactions() {
  const [modalOpen, setModalOpen] = useState(false)
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [filterCategory, setFilterCategory] = useState<CategoryId | 'all'>('all')
  const [search, setSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const { transactions } = useAppStore()

  // Unique categories in dataset
  const usedCategories = useMemo(() => {
    const set = new Set(transactions.map((t) => t.category))
    return Array.from(set).map((id) => CATEGORIES[id])
  }, [transactions])

  // Filtered + sorted transactions
  const filtered = useMemo(() => {
    return transactions
      .filter((t) => {
        if (filterType !== 'all' && t.type !== filterType) return false
        if (filterCategory !== 'all' && t.category !== filterCategory) return false
        if (search && !t.description.toLowerCase().includes(search.toLowerCase())) return false
        return true
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [filterType, filterCategory, search])

  // Group by month
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    filtered.forEach((t) => {
      const d = new Date(t.date)
      const key = `${d.getFullYear()}-${d.getMonth()}`
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(t)
    })
    return Array.from(map.entries()).map(([key, txs]) => {
      const d = new Date(txs[0].date)
      const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      const monthIncome = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
      const monthExpense = txs
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0)
      return { key, label, txs, monthIncome, monthExpense }
    })
  }, [filtered])

  const totalIncome = filtered
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0)
  const totalExpenses = filtered
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)
  const hasActiveFilter = filterType !== 'all' || filterCategory !== 'all' || search !== ''

  return (
    <>
      <main className="page-wrap px-4 pb-28 pt-6 sm:pb-12">
        {/* ── Page header ─────────────────────────────── */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="display-title text-2xl font-bold text-(--sea-ink) sm:text-3xl">
              Transactions
            </h1>
            <p className="text-sm text-(--sea-ink-soft)">
              {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
            </p>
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

        {/* ── Summary strip ────────────────────────────── */}
        <div className="island-shell rise-in mb-4 grid grid-cols-2 divide-x divide-[var(--line)] rounded-2xl overflow-hidden">
          <div className="px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-(--sea-ink-soft) mb-1">
              Income
            </p>
            <p className="text-lg font-bold tabular-nums" style={{ color: '#22c55e' }}>
              {formatCurrency(totalIncome)}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-(--sea-ink-soft) mb-1">
              Expenses
            </p>
            <p className="text-lg font-bold tabular-nums" style={{ color: '#ef4444' }}>
              {formatCurrency(totalExpenses)}
            </p>
          </div>
        </div>

        {/* ── Search + filter bar ──────────────────────── */}
        <div className="mb-4 flex flex-col gap-2">
          <div className="flex gap-2">
            {/* Search */}
            <div
              className="flex flex-1 items-center gap-2 rounded-xl px-3.5 py-2.5"
              style={{
                background: 'var(--chip-bg)',
                border: '1px solid var(--line)',
              }}
            >
              <Search size={15} className="flex-shrink-0 text-(--sea-ink-soft)" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-(--sea-ink-soft)/50 text-(--sea-ink)"
              />
              {search && (
                <button onClick={() => setSearch('')} className="text-(--sea-ink-soft) hover:text-(--sea-ink)">
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Filter toggle */}
            <button
              onClick={() => setShowFilters((p) => !p)}
              className="flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all"
              style={{
                background: showFilters ? 'rgba(79,184,178,0.14)' : 'var(--chip-bg)',
                border: `1px solid ${showFilters ? 'rgba(79,184,178,0.4)' : 'var(--line)'}`,
                color: showFilters ? 'var(--lagoon-deep)' : 'var(--sea-ink-soft)',
              }}
            >
              <SlidersHorizontal size={15} />
              <span className="hidden sm:inline">Filters</span>
              {hasActiveFilter && (
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: 'var(--lagoon)' }}
                />
              )}
            </button>
          </div>

          {/* Expanded filters */}
          {showFilters && (
            <div
              className="island-shell flex flex-wrap gap-3 rounded-2xl p-4"
            >
              {/* Type filter */}
              <div className="flex flex-col gap-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-(--sea-ink-soft)">
                  Type
                </p>
                <div
                  className="flex rounded-xl p-0.5 gap-0.5"
                  style={{ background: 'var(--line)' }}
                >
                  {(['all', 'income', 'expense'] as FilterType[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setFilterType(t)}
                      className="rounded-[10px] px-3 py-1.5 text-xs font-semibold capitalize transition-all"
                      style={
                        filterType === t
                          ? {
                              background: 'var(--surface-strong)',
                              color: 'var(--sea-ink)',
                              boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                            }
                          : { color: 'var(--sea-ink-soft)' }
                      }
                    >
                      {t === 'all' ? 'All' : t === 'income' ? '+ Income' : '− Expense'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category filter */}
              <div className="flex flex-col gap-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-(--sea-ink-soft)">
                  Category
                </p>
                <div className="relative">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value as CategoryId | 'all')}
                    className="appearance-none rounded-xl px-3 py-1.5 pr-7 text-xs font-semibold outline-none transition-all"
                    style={{
                      background: 'var(--surface-strong)',
                      border: '1px solid var(--line)',
                      color: 'var(--sea-ink)',
                    }}
                  >
                    <option value="all">All categories</option>
                    {usedCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={12}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-(--sea-ink-soft)"
                  />
                </div>
              </div>

              {/* Clear */}
              {hasActiveFilter && (
                <button
                  onClick={() => {
                    setFilterType('all')
                    setFilterCategory('all')
                    setSearch('')
                  }}
                  className="self-end rounded-xl px-3 py-1.5 text-xs font-semibold text-[#ef4444] transition-all hover:bg-[rgba(239,68,68,0.08)]"
                >
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── Transaction list ─────────────────────────── */}
        {grouped.length === 0 ? (
          <div className="island-shell flex flex-col items-center gap-3 rounded-[1.5rem] py-16 text-center">
            <span className="text-5xl">🔍</span>
            <p className="text-base font-semibold text-(--sea-ink)">No transactions found</p>
            <p className="text-sm text-(--sea-ink-soft)">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {grouped.map(({ key, label, txs, monthIncome, monthExpense }) => (
              <section key={key}>
                {/* Month header */}
                <div className="mb-2 flex items-center justify-between px-1">
                  <h2 className="text-sm font-bold text-(--sea-ink)">{label}</h2>
                  <div className="flex gap-3 text-xs font-semibold tabular-nums">
                    {monthIncome > 0 && (
                      <span style={{ color: '#22c55e' }}>+{formatCurrency(monthIncome)}</span>
                    )}
                    {monthExpense > 0 && (
                      <span style={{ color: '#ef4444' }}>−{formatCurrency(monthExpense)}</span>
                    )}
                  </div>
                </div>

                {/* Transaction cards */}
                <div
                  className="island-shell overflow-hidden rounded-2xl divide-y divide-[var(--line)]"
                >
                  {txs.map((tx) => {
                    const cat = CATEGORIES[tx.category]
                    const isIncome = tx.type === 'income'
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--chip-bg)]"
                      >
                        <div
                          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-lg"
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
                        <div className="flex-shrink-0 text-right">
                          <p
                            className="text-sm font-bold tabular-nums"
                            style={{ color: isIncome ? '#22c55e' : '#ef4444' }}
                          >
                            {isIncome ? '+' : '−'}{formatCurrency(tx.amount)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <AddTransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <BottomNav onAddClick={() => setModalOpen(true)} />
    </>
  )
}
