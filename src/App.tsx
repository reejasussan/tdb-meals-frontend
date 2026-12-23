import { MealsListPage } from './components/MealsListPage';

export function App() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-orange-800 uppercase">
              Travancore Devaswom Board
            </p>
            <h1 className="text-lg font-bold text-stone-900">TDB Meals</h1>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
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
