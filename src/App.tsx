export function App() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-orange-800 uppercase">
              Travancore Devaswom Board
            </p>
            <h1 className="text-lg font-bold text-stone-900">TDB Meals</h1>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
            100% Vegetarian
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
          <h2 className="text-xl font-semibold text-stone-900">
            Meal Coupon Pre-Order App
          </h2>
          <p className="mt-2 text-sm text-stone-700">
            Base project setup and typed in-memory mock API are ready. Implement features across
            branches P1 through P5.
          </p>
        </section>
      </main>
    </div>
  );
}
