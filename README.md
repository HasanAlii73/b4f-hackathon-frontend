# b4f-hackathon-frontend

TODO: project description, to be set once the idea is chosen.

## Tech stack

- [Vite](https://vite.dev/) 8
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/) 6
- [Tailwind CSS](https://tailwindcss.com/) 4 (via `@tailwindcss/vite`)
- [React Router](https://reactrouter.com/) 7
- [axios](https://axios-http.com/)
- [Cairo](https://fontsource.org/fonts/cairo) font (`@fontsource-variable/cairo`)
- ESLint and Prettier

The UI is Arabic and right-to-left (`<html lang="ar" dir="rtl">`). Prefer logical Tailwind utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`) over `ml-*`/`mr-*`.

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment variables

<<<<<<< HEAD
| Variable        | Description                                                                                      | Default                                   |
| --------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `VITE_API_URL`  | Backend URL, either the server origin or API root ending in `/api`.                              | `https://hackathon-zoz1.onrender.com/api` |
| `VITE_USE_MOCK` | Use the in-browser mock services instead of the backend. Set to `false` to use the deployed API. | `false`                                   |
=======
| Variable        | Description                                                                                          | Default                                      |
| --------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `VITE_API_URL`  | Backend URL, either the server origin or API root ending in `/api`.                                  | `https://hackathon-zoz1.onrender.com/api`    |
| `VITE_USE_MOCK` | Use the in-browser mock services instead of the backend. Set to `false` to use the deployed API.     | `false`                                      |
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6

## Scripts

| Script            | Description                           |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Start the Vite dev server.            |
| `npm run build`   | Type-check and build for production.  |
| `npm run lint`    | Run ESLint.                           |
| `npm run format`  | Format the codebase with Prettier.    |
| `npm run preview` | Preview the production build locally. |
| `npm test`        | Run the Vitest suite (`vitest run`).  |

## Routes

| Path                           | Page               | Access                                          |
| ------------------------------ | ------------------ | ----------------------------------------------- |
| `/`                            | Home               | Guests see role cards; signed-in users redirect |
| `/login`                       | Login              | Guest only                                      |
| `/register`                    | Register           | Guest only                                      |
| `/shipper/loads`               | My loads           | Shipper                                         |
| `/shipper/loads/new`           | Add load           | Shipper                                         |
| `/shipper/loads/:id/matches`   | Match results      | Shipper                                         |
| `/shipper/requests`            | My requests        | Shipper                                         |
| `/shipper/requests/:id`        | Request details    | Shipper                                         |
| `/driver/trucks`               | My trucks          | Driver                                          |
| `/driver/trips`                | My trips           | Driver                                          |
| `/driver/trips/new`            | Add trip           | Driver                                          |
| `/driver/trips/:id`            | Trip details       | Driver                                          |
| `/driver/requests`             | Incoming requests  | Driver                                          |
| `/driver/requests/:id/deliver` | Confirm delivery   | Driver                                          |
| `/admin`                       | Admin overview     | Admin                                           |
| `/stats`                       | Corridor stats     | Any authenticated role                          |
| `/dev/components`              | Component showcase | Development only (not in production builds)     |

## Auth

Access and refresh tokens are stored in `localStorage` (`access_token`, `refresh_token`) and sent as `Authorization: Bearer <accessToken>`. On a `401` from any endpoint other than login/register/refresh, the app calls `POST /auth/refresh` once (single-flight) and retries the failed request; if refresh fails, the user is logged out.

The contract lives in `docs/API_CONTRACT.md`.

### Mock mode

With `VITE_USE_MOCK=true`, `src/services/authService.ts` uses `src/services/mock/mockAuth.ts` and the rest of the app uses the shared mock backend in `src/services/mock` (`mockApi`) instead of the real server. It runs entirely in the browser with ~600 ms of fake latency and keeps all data in `localStorage` (`mock_*` keys), so registered users, loads, trips and requests persist across reloads.

> **Note:** in mock mode, registered users, including their passwords, are stored in plain text in the browser's `localStorage`. Only use fake passwords.

Demo accounts (password for all: `Demo@1234567`):

| Email                  | Role      |
| ---------------------- | --------- |
| `shipper@example.com`  | `shipper` |
| `driver@example.com`   | `driver`  |
| `driver2@example.com`  | `driver`  |
| `shipper2@example.com` | `shipper` |
| `admin@example.com`    | `admin`   |

### Mock API

`src/services/mock/index.ts` exports `mockApi`, a method per contract endpoint. All methods enforce roles, business rules, capacity and the privacy rules of contract section 3, and throw `AppError` with the contract's `code`/`status`.

| Method                                    | Description                                                  |
| ----------------------------------------- | ------------------------------------------------------------ |
| `mockApi.cities.list()`                   | The 6 corridor cities (public).                              |
| `mockApi.trucks.mine()`                   | Current driver's trucks.                                     |
| `mockApi.trucks.create(payload)`          | Add a truck (driver, capacity 100–40000 kg).                 |
| `mockApi.trips.create(payload)`           | Publish a trip with ordered stops; supports return trips.    |
| `mockApi.trips.mine(query)`               | Driver's trips, optional `status` filter, by departure.      |
| `mockApi.trips.get(id)`                   | Trip detail (owning driver or any shipper).                  |
| `mockApi.trips.updateStatus(id, payload)` | scheduled→in_progress/cancelled, in_progress→completed.      |
| `mockApi.loads.create(payload)`           | Publish a load (shipper).                                    |
| `mockApi.loads.mine(query)`               | Shipper's loads, newest first, optional `status`.            |
| `mockApi.loads.get(id)`                   | Load detail (owner only).                                    |
| `mockApi.loads.matches(id)`               | Matching scheduled trips for an open load, sorted by price.  |
| `mockApi.requests.create(payload)`        | Request a trip for a load (shipper).                         |
| `mockApi.requests.mine(query)`            | Shipper's requests, newest first.                            |
| `mockApi.requests.incoming(query)`        | Requests on the driver's trips (`status`, `tripId` filters). |
| `mockApi.requests.get(id)`                | Request detail for either party, privacy-filtered.           |
| `mockApi.requests.respond(id, payload)`   | Driver accepts (issues delivery code) or rejects.            |
| `mockApi.requests.cancel(id)`             | Shipper cancels a pending request.                           |
| `mockApi.requests.deliver(id, payload)`   | Driver closes an accepted request with the delivery code.    |
| `mockApi.requests.rate(id, payload)`      | Rate the other party on a delivered request.                 |
| `mockApi.stats.corridor()`                | Corridor stats for the pitch (cost/kg, occupancy).           |

To reset the mock data, call `resetMockDb()` from `src/services/mock/db.ts` or clear the `mock_*` keys in `localStorage` (`localStorage.clear()` also works but logs the user out).

## Folder structure

```
src/
  app/         App-level setup: providers, router, global configuration.
  components/  Shared, reusable UI components used across features.
  features/    Feature modules; each folder holds its own components, hooks and logic.
  layouts/     Page layouts (shells, headers, sidebars) that wrap pages.
  lib/         Generic utilities and helpers with no app-specific logic.
  services/    API clients and calls to the backend (uses `VITE_API_URL`), plus mocks in `mock/`.
  types/       Shared TypeScript types and interfaces.
  index.css    Tailwind import, `@theme` tokens and base styles.
  main.tsx     Application entry point.
```

## Backend

Backend repository: TODO: add link to the backend repo.

### Backend requirements

- Allow CORS for the frontend origin. For NestJS: `app.enableCors({ origin: <frontend url> })`.
- Follow the API contract in `docs/API_CONTRACT.md`.
- Set `VITE_API_URL` to the backend's base URL.

For local development, copy `.env.example` to `.env`. The API client accepts either the backend origin (for example, `https://hackathon-zoz1.onrender.com`) or the API root ending in `/api`; it adds the prefix only when needed. For a Vercel deployment, set `VITE_API_URL` and `VITE_USE_MOCK=false` in the project's environment variables, then redeploy so Vite includes the settings in the build. If the backend is unavailable, set `VITE_USE_MOCK=true` as a demo fallback.
