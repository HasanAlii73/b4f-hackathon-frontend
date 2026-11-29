BASE CONTEXT
Repo "b4f-hackathon-frontend": Vite 8, React 19, TypeScript 6, Tailwind CSS 4, React Router 7 (`react-router`, `react-router/dom`), axios, Cairo font. Arabic UI, RTL. Code style: Prettier (no semicolons, single quotes, trailing commas, printWidth 100). The tsconfig has erasableSyntaxOnly (no enums, no constructor parameter properties) and verbatimModuleSyntax (use `import type`). The `@/` alias maps to `src/`. ESLint uses eslint-plugin-react-hooks 7 (no synchronous setState in effect bodies) and react-refresh (files that export components export only components).

PROJECT: a platform that matches agricultural loads with trucks already travelling along one corridor in Syria: اللاذقية، جبلة، بانياس، طرطوس، حمص، دمشق. Roles: `shipper` and `driver` (plus a seeded `admin` with no screens). Mock mode (`USE_MOCK` in src/lib/constants.ts) makes the whole app work without a backend.

SOURCE OF TRUTH: docs/API_CONTRACT.md in this repo. Read it fully before writing any type, service or mock. Never invent fields, endpoints or error codes. If something you need is missing or ambiguous, skip that part, implement the rest, and list the open questions in your final report.

RULES

1. Edit only the files named in the task (plus the imports that must change to keep the build green).
2. Never compute price, capacity or matching in UI components or in the real (non-mock) services.
3. Colors: use only tokens that exist in src/index.css (read it first). Never hard-code hex values. Do not edit index.css.
4. RTL: logical utilities only (ms, me, ps, pe, start, end, border-s, border-e), never ml/mr/pl/pr/left/right.
5. API calls go through the axios instance in src/services/http.ts. Base URL is `${VITE_API_URL}/api`.
6. Business errors carry a `code`; show an Arabic message per code. Validation errors (400) have `message` as an array.
7. All user-facing text is Arabic.
8. Do not commit or push. Do not install dependencies unless the task says so.
9. When done run `npm run format`, `npm run lint`, `npm run build`; fix what you broke. Finish with a short report: files created, changed, deleted; the open questions about the contract; and the lint and build results.
