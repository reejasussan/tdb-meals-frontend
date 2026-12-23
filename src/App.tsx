import { MealsListPage } from './components/MealsListPage';
import { StatusBadge } from './components/StatusBadge';
import { TdbMealsLogo } from './components/TdbMealsLogo';

export function App() {
  return (
    <div className="min-h-screen bg-cream text-primary-dark">
      <header className="border-b border-border-subtle bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <TdbMealsLogo />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">
                Travancore Devaswom Board
              </p>
              <h1 className="text-lg leading-tight font-bold text-primary-dark">TDB Meals</h1>
            </div>
          </div>
          <StatusBadge tone="success">100% Vegetarian</StatusBadge>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <MealsListPage />
      </main>
    </div>
  );
}
