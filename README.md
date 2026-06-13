# ExpenseTracker

A personal finance dashboard built with React and Vite. Track income and expenses, visualize spending with charts, set monthly budgets, and manage categories — all with a glassmorphism UI and dark/light themes.

## Features

- **Dashboard** — KPI cards, transaction list with search/filter/sort, quick-add expenses
- **Analytics** — Income vs expense bar chart, category pie chart, balance trend
- **Budget** — Monthly limits, per-category budgets, over-budget warnings
- **Settings** — Profile name, theme toggle, currency, category management, CSV/JSON export

## Tech Stack

- React 19 + Vite 8
- Recharts for data visualization
- Lucide React for icons
- LocalStorage persistence

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
  components/     # UI components, modals, sidebar
  components/ui/    # Shared Button, Card, KpiCard, etc.
  context/          # State management (Context + reducer)
  pages/            # Dashboard, Analytics, Budget, Settings
  utils/            # Currency and date helpers
```
