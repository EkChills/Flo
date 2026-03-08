import { Link } from '@tanstack/react-router'
import ThemeToggle from './ThemeToggle'
import { LayoutDashboard, List, Target } from 'lucide-react'

const navLinks = [
  { to: '/' as const, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions' as const, label: 'Transactions', icon: List },
  { to: '/budgets' as const, label: 'Budgets', icon: Target },
]

export default function Header() {
  return (
    <header
      className="sticky top-0 z-50 border-b border-(--line) px-4 backdrop-blur-lg"
      style={{ background: 'var(--header-bg)' }}
    >
      <nav className="page-wrap flex items-center gap-3 py-3 sm:py-3.5">
        {/* Logo */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-full border border-(--chip-line) bg-(--chip-bg) px-3.5 py-2 text-sm font-bold text-(--sea-ink) no-underline shadow-[0_8px_24px_rgba(30,90,72,0.08)] transition hover:border-[rgba(79,184,178,0.4)] mr-2 flex-shrink-0"
        >
          <span
            className="flex h-5 w-5 items-center justify-center rounded-md text-white text-[10px] font-black"
            style={{
              background: 'linear-gradient(135deg, var(--lagoon), var(--palm))',
            }}
          >
            F
          </span>
          <span className="hidden sm:inline">Flo</span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden sm:flex items-center gap-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-(--sea-ink-soft) no-underline transition hover:bg-(--link-bg-hover) hover:text-(--sea-ink)"
              activeProps={{
                className:
                  'flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-(--lagoon-deep) no-underline transition bg-(--chip-bg) border border-(--chip-line)',
              }}
            >
              <Icon size={15} strokeWidth={1.75} />
              {label}
            </Link>
          ))}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
