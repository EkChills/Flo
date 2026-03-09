# Flo — Personal Finance Tracker

A clean, premium personal finance tracker. Track income and expenses, set monthly budgets, and get a clear picture of your financial health — all stored locally in your browser.

**Live demo:** https://flo-mauve.vercel.app/
**Source code:** https://github.com/EkChills/Flo

---

## Getting Started

```bash
npm install
npm run dev
```

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | TanStack Start (React 19 + Vite 7) |
| Routing | TanStack Router (file-based) |
| Styling | Tailwind CSS v4 |
| State | React `useReducer` + Context API |
| Persistence | `localStorage` via custom `useLocalStorage` hook |
| Icons | Lucide React |
| Fonts | Fraunces (display) · Manrope (body) |

---

## What Was Built

Three pages connected by a shared global store:

**Dashboard** — Balance overview, spending breakdown donut chart (built from scratch with SVG `stroke-dasharray`), budget health mini-bars, and a recent transactions list.

**Transactions** — Full transaction history grouped by month, with search, type filter (income/expense), and category dropdown. Each month shows its own income/expense totals.

**Budgets** — Per-category budget cards with radial SVG progress rings and a linear bar. Inline editing for budget limits. An overall health summary card at the top. Add new budget categories on the fly.

**Add Transaction Modal** — Opens as a bottom sheet on mobile, centered dialog on desktop. Dispatches to the global store and persists immediately to localStorage.

**Theme** — Light / Dark / Auto (system) with a zero-flash inline script that applies the correct theme before React hydrates.

---

## Design & Architecture Choices

**CSS variable token system** — All colors are defined as CSS custom properties (e.g. `--sea-ink`, `--lagoon-deep`, `--btn-primary`) and swapped per theme using `@custom-variant dark`. This makes the entire design theme-aware without any runtime JavaScript for styling.


**Pure reducer pattern** — The reducer lives in its own `reducer.ts` with zero React imports. The store (`store.tsx`) composes `useReducer` + `useLocalStorage` — the lazy initializer hydrates state from localStorage on mount, and a single `useEffect` mirrors both slices back whenever they change.


**Click outside to close** — The backdrop behind the modal panel has `onClick={onClose}`. The panel itself is `relative z-10`, so clicks on the panel are absorbed before they reach the backdrop.

**Accessibility via ARIA** — Interactive elements are annotated throughout for screen reader and keyboard users. The modal uses `role="dialog"` and `aria-modal="true"` so assistive technologies announce it as a dialog layer. Icon-only buttons (the close button, budget edit/confirm/cancel buttons) carry descriptive `aria-label` attributes. The `<nav>` element wrapping the bottom navigation provides implicit landmark semantics.

---

## What I'd Improve With More Time

- **Server-side persistence** — Move from localStorage to a proper database (e.g. Postgres via Supabase/Drizzle) with user auth
- **Transaction editing** — Currently you can only add or delete; inline editing like the budget cards would be natural
- **Analytics with date range selection** — The dashboard is locked to the current month; selectable time ranges with trend lines would add real value
- **Export** — CSV / PDF export of transaction history
- **Multiple accounts** — Separate cash, checking, savings accounts with a consolidated view

---

## Challenges

**Combining `useReducer` with a `useState`-based localStorage hook** — The custom `useLocalStorage` hook exposes `state` and `setState`. Wiring this with `useReducer` required using the lazy initializer (third argument) to hydrate from localStorage on mount, then a single `useEffect` to mirror changes back — keeping both slices in one effect to avoid double-writes.

---

## Time Spent

Approximately **6–8 hours** end to end: initial architecture and design system setup, three pages with mock data, state management wiring, localStorage persistence, dark mode polish, and mobile bottom nav.
