# b4f-hackathon-frontend

TODO: project description, to be set once the idea is chosen.

## Tech stack

- [Vite](https://vite.dev/) 8
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/) 6
- [Tailwind CSS](https://tailwindcss.com/) 4 (via `@tailwindcss/vite`)
- [React Router](https://reactrouter.com/) 7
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

| Variable       | Description                  | Default                 |
| -------------- | ---------------------------- | ----------------------- |
| `VITE_API_URL` | Base URL of the backend API. | `http://localhost:3000` |

## Scripts

| Script            | Description                           |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Start the Vite dev server.            |
| `npm run build`   | Type-check and build for production.  |
| `npm run lint`    | Run ESLint.                           |
| `npm run format`  | Format the codebase with Prettier.    |
| `npm run preview` | Preview the production build locally. |

## Routes

| Path              | Page                                  |
| ----------------- | ------------------------------------- |
| `/login`          | Login                                 |
| `/register`       | Register                              |
| `/`               | Dashboard                             |
| `/dev/components` | Component showcase (development only) |

## Folder structure

```
src/
  app/         App-level setup: providers, router, global configuration.
  components/  Shared, reusable UI components used across features.
  features/    Feature modules; each folder holds its own components, hooks and logic.
  layouts/     Page layouts (shells, headers, sidebars) that wrap pages.
  lib/         Generic utilities and helpers with no app-specific logic.
  services/    API clients and calls to the backend (uses `VITE_API_URL`).
  types/       Shared TypeScript types and interfaces.
  index.css    Tailwind import, `@theme` tokens and base styles.
  main.tsx     Application entry point.
```

## Backend

Backend repository: TODO: add link to the backend repo.
