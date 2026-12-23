import { MealsListPage } from './components/MealsListPage';

export function App() {
  return (
    <div className="min-h-screen bg-cream text-primary-dark">
      <header className="border-b-2 border-accent-gold bg-primary-dark text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-accent-gold uppercase">
              Travancore Devaswom Board
            </p>
            <h1 className="text-lg font-bold text-white">TDB Meals</h1>
          </div>
          <span className="shrink-0 rounded-full bg-accent-gold px-3 py-1 text-xs font-bold text-primary-dark">
            100% Vegetarian
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <MealsListPage />
      </main>
    </div>
  );
}
