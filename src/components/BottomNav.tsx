import { Link, useMatchRoute } from '@tanstack/react-router'
import { LayoutDashboard, List, Target, Plus } from 'lucide-react'

interface BottomNavProps {
  onAddClick: () => void
}

function NavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  const matchRoute = useMatchRoute()
  const isActive = !!matchRoute({ to, fuzzy: to !== '/' })

  return (
    <Link
      to={to}
      className={`flex flex-1 flex-col items-center gap-1 py-3 transition-colors ${
        isActive ? 'text-(--lagoon-deep)' : 'text-(--sea-ink-soft)'
      }`}
    >
      <span
        className="flex h-8 w-8 items-center justify-center rounded-2xl transition-all duration-200"
        style={isActive ? { background: 'rgba(50,143,151,0.12)' } : undefined}
      >
        {icon}
      </span>
      <span className={`text-[10px] font-semibold ${isActive ? 'opacity-100' : 'opacity-70'}`}>
        {label}
      </span>
    </Link>
  )
}

export default function BottomNav({ onAddClick }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 sm:hidden"
      style={{
        background: 'var(--header-bg)',
        backdropFilter: 'blur(16px)',
        borderTop: '1px solid var(--line)',
      }}
    >
      <div className="flex items-center pb-[env(safe-area-inset-bottom,0px)]">
        <NavItem to="/" icon={<LayoutDashboard size={20} strokeWidth={1.75} />} label="Dashboard" />
        <NavItem to="/transactions" icon={<List size={20} strokeWidth={1.75} />} label="Transactions" />

        {/* Center FAB */}
        <div className="flex flex-1 flex-col items-center py-2">
          <button
            onClick={onAddClick}
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-white transition-all duration-200 active:scale-95"
            style={{ background: 'var(--btn-primary)' }}
            aria-label="Add transaction"
          >
            <Plus size={22} strokeWidth={2.5} />
          </button>
          <span className="mt-0.5 text-[10px] font-semibold text-(--sea-ink-soft)">Add</span>
        </div>

        <NavItem to="/budgets" icon={<Target size={20} strokeWidth={1.75} />} label="Budgets" />

        {/* Spacer to balance the 5-slot layout */}
        <div className="flex-1" />
      </div>
    </nav>
  )
}
