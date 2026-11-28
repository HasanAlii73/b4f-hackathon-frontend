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

| Variable        | Description                                                                                          | Default                 |
| --------------- | ---------------------------------------------------------------------------------------------------- | ----------------------- |
| `VITE_API_URL`  | Base URL of the backend API.                                                                         | `http://localhost:3000` |
| `VITE_USE_MOCK` | Use the in-browser mock auth service instead of the backend. Set to false once the backend is ready. | `true`                  |

## Scripts

| Script            | Description                           |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Start the Vite dev server.            |
| `npm run build`   | Type-check and build for production.  |
| `npm run lint`    | Run ESLint.                           |
| `npm run format`  | Format the codebase with Prettier.    |
| `npm run preview` | Preview the production build locally. |

## Routes

| Path              | Page               | Access                                      |
| ----------------- | ------------------ | ------------------------------------------- |
| `/login`          | Login              | Guest only (signed-in users go to `/`)      |
| `/register`       | Register           | Guest only (signed-in users go to `/`)      |
| `/`               | Dashboard          | Protected (guests go to `/login`)           |
| `/dev/components` | Component showcase | Development only (not in production builds) |

## Auth

The access token is stored in `localStorage` (`auth_token`) and sent as `Authorization: Bearer <token>`. A `401` from any endpoint other than login/register logs the user out.

### Mock mode

With `VITE_USE_MOCK=true`, `src/services/authService.ts` uses `src/services/mock/mockAuth.ts` instead of the backend. It runs entirely in the browser with ~600 ms of fake latency and keeps users in `localStorage` (`mock_users`). Newly registered users get the `user` role.

> **Note:** in mock mode, registered users, including their passwords, are stored in plain text in the browser's `localStorage`. Only use fake passwords.

Demo accounts:

| Email               | Password | Role    |
| ------------------- | -------- | ------- |
| `admin@example.com` | `123456` | `admin` |
| `user@example.com`  | `123456` | `user`  |

### Assumed API contract

This contract is an assumption and must be checked against the backend. Contract details live only in `src/services/` and `src/types/`.

| Endpoint              | Request                       | Response                              |
| --------------------- | ----------------------------- | ------------------------------------- |
| `POST /auth/login`    | `{ email, password }`         | `{ accessToken: string, user: User }` |
| `POST /auth/register` | `{ name, email, password }`   | `{ accessToken: string, user: User }` |
| `GET /auth/me`        | `Authorization: Bearer` token | `User`                                |

`User = { id: string, name: string, email: string, role: 'admin' \| 'user' }`. Errors follow the NestJS default: `{ statusCode: number, message: string | string[], error: string }`.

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
- Follow the API contract described in the [Auth](#auth) section.
- Set `VITE_API_URL` to the backend's base URL.

If the backend is unavailable, deploying with `VITE_USE_MOCK=true` is a safe fallback for demos.
