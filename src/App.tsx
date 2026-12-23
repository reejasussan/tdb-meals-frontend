import { NavLink, Route, Routes } from 'react-router-dom';
import { MealsListPage } from './components/MealsListPage';
import { OrdersListPage } from './components/OrdersListPage';
import { TdbMealsLogo } from './components/TdbMealsLogo';

function navLinkClassName({ isActive }: { isActive: boolean }): string {
  return `inline-flex min-h-10 items-center justify-center rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-accent-gold text-primary-dark' : 'text-white hover:bg-primary'
  }`;
}

export function App() {
  return (
    <div className="min-h-screen bg-cream text-primary-dark">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-accent-gold focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary-dark"
      >
        Skip to main content
      </a>

      <header className="border-b-2 border-accent-gold bg-primary-dark text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <TdbMealsLogo />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-accent-gold uppercase">
                Travancore Devaswom Board
              </p>
              <h1 className="text-lg leading-tight font-bold text-white">TDB Meals</h1>
            </div>
          </div>

          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-2">
            <NavLink to="/" end className={navLinkClassName}>
              Order Meals
            </NavLink>
            <NavLink to="/orders" className={navLinkClassName}>
              Orders List
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-6 outline-none sm:py-8">
        <Routes>
          <Route path="/" element={<MealsListPage />} />
          <Route path="/orders" element={<OrdersListPage />} />
        </Routes>
      </main>
    </div>
  );
}
