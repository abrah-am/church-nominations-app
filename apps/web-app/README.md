# OneBody web app

Private React, TypeScript, and Vite frontend for OneBody. It is independent of the preserved `apps/web` and `apps/web-next` reference apps.

## Runtime

Node.js **24.22.2**, pinned in [`.nvmrc`](.nvmrc) and `package.json` `engines`.

```sh
cd apps/web-app
nvm use
npm ci
```

## Commands

```sh
npm run dev     # Vite development server
npm run lint    # ESLint
npm test        # Vitest
npm run build   # TypeScript project build, then Vite production build
npm run check   # lint, tests, and build
```

## Layout

- `src/app` — application composition: `App` (locale provider + router), `routes.tsx`, `paths.ts`, `navigation.ts`
- `src/app/shell` — application shell: sidebar/header layout, navigation and route placeholders
- `src/components/ui` — shadcn-compatible primitives (`button`, `sheet`) reused selectively from the reference app
- `src/i18n` — English and Spanish message resources plus `LocaleProvider` / `useMessages`
- `src/lib/utils.ts` — shadcn-compatible `cn` helper
- `src/index.css` and `components.json` — Tailwind and shadcn-compatible styling foundation

## Routes

- `/nominations` — default destination (`/` and unknown paths redirect here)
- `/settings`

Both destinations are placeholders. Desktop (≥1024px) shows a fixed left sidebar; narrower widths replace it with an **Open navigation** button and a dismissible navigation sheet.

The app follows the browser language for Spanish (`es` or `es-*`) and otherwise uses English. There is no language selector yet.
