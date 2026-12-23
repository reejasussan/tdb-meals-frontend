# TDB Meals — Frontend

Vegetarian meal coupon pre-order web application for Travancore Devaswom Board pilgrim centres and guest houses, built with **React 18**, **TypeScript (strict)**, **Vite**, **Tailwind CSS v4**, and **Vitest + React Testing Library**.

> **Note:** Uses an in-memory mock API (`src/api/`) with simulated network latency (200–1000 ms) and a configurable failure rate (default 10%). No real backend is required.

## Features

- **Meals List (`/`)**: Choose a pilgrim centre, search vegetarian meal types by name, view prices in INR, clearly distinguish unavailable meals, and recover from API errors with Retry.
- **Cart & Order Form (`/`)**: Add meals, update quantities (`1–50`), remove items, persist cart + centre in `localStorage`, validate pilgrim details inline (including non-past local date), and confirm before switching centres with a non-empty cart.
- **Order Confirmation (`/`)**: Places orders via `createOrder` with 3-layer duplicate-submit protection (`disabled` button, synchronous `useRef` lock, `idempotencyKey`), preserves cart/form on failure, and displays order number, dining hall, and authoritative total on success.
- **Staff Orders List (`/orders`)**: Filter by date, status, and phone number with pagination (`10` per page) persisted in URL query params; cancel confirmed orders via an accessible confirmation dialog updating status in place.
- **Mobile & Accessibility**: Zero horizontal scroll at `360 px`, mobile **Jump to cart** link, skip-to-main-content link, modal focus trapping, proper `<label>` + `aria-invalid` + `aria-describedby` + `role="alert"` wiring, verified WCAG AA palette contrast, and a full keyboard-only ordering test.

## Getting Started

```bash
npm install
npm run dev
```

*(On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`.)*

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Run strict TypeScript type check |
| `npm run test` | Run Vitest unit & component tests once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run build` | Type-check and build production bundle |
| `npm run preview` | Preview production build locally |

## Mock API (`src/api/`)

- Seeded with **3 pilgrim centres**, **8–9 vegetarian meals per centre** (including active and inactive items), **2–3 dining halls per centre**, and **52 existing orders**.
- Exposes `getCentres()`, `getMeals(centreId)`, `getDiningHalls(centreId)`, `createOrder(request)`, `getOrders(query)`, and `cancelOrder(orderId)`.
- Use `configureMockApi({ minDelayMs, maxDelayMs, failureRate })` and `resetMockDb()` in tests or local debugging.

## Pull Requests

- **P1 — Meals List:** [PR #1](https://github.com/reejasussan/tdb-meals-frontend/pull/1)
- **P2 — Cart and Order Form:** [PR #2](https://github.com/reejasussan/tdb-meals-frontend/pull/2)
- **Theme & Logo:** [PR #3](https://github.com/reejasussan/tdb-meals-frontend/pull/3)
- **P3 — Order Confirmation:** [PR #4](https://github.com/reejasussan/tdb-meals-frontend/pull/4)
- **P4 — Orders List (+ UI focus & map-pin polish):** [PR #5](https://github.com/reejasussan/tdb-meals-frontend/pull/5)
- **P5 — Mobile and Accessibility:** [PR #6](https://github.com/reejasussan/tdb-meals-frontend/pull/6)
