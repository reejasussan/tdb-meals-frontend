# TDB Meals — Frontend

Vegetarian meal coupon pre-order web application for Travancore Devaswom Board pilgrim centres and guest houses, built with **React 18**, **TypeScript (strict)**, **Vite**, **Tailwind CSS**, and **Vitest + React Testing Library**.

> **Note:** Uses an in-memory mock API (`src/api/`) with simulated network latency (200–1000 ms) and a configurable failure rate (default 10%). No real backend is required.

## Getting Started

```bash
npm install
npm run dev
```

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

## Pull Requests (P1–P5)

- **P1 — Meals List:** _TBD_
- **P2 — Cart and Order Form:** _TBD_
- **P3 — Order Confirmation:** _TBD_
- **P4 — Orders List:** _TBD_
- **P5 — Mobile and Accessibility:** _TBD_
