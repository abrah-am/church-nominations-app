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
- `src/features/auth` — sign-in page (`LoginPage`) and pure form validation rules (`login-validation.ts`)
- `src/components/ui` — shadcn-compatible primitives (`button`, `sheet`, `input`, `label`) reused selectively from the reference app
- `src/i18n` — English and Spanish message resources plus `LocaleProvider` (locale state, persistence and `document.lang` sync), `useMessages` / `useLocale` / `useSetLocale`, and the shared `LanguageSelector`
- `src/lib/utils.ts` — shadcn-compatible `cn` helper
- `src/index.css` and `components.json` — Tailwind and shadcn-compatible styling foundation

## Routes

- `/login` — sign-in page rendered outside the shell (no sidebar). It validates required fields and email format locally and, on a valid submission, reports that authentication is not connected yet. It does not authenticate, call the API, store credentials or protect any route (see APP-004).
- `/nominations` — default destination (`/` and unknown paths redirect here)
- `/settings`

Both destinations are placeholders. Desktop (≥1024px) shows a fixed left sidebar; narrower widths replace it with an **Open navigation** button and a dismissible navigation sheet.

## Language

The header offers a native **English / Español** selector on every width, including the login page. Switching updates the UI in place (no reload or route change) and keeps `document.documentElement.lang` in sync. The chosen locale is stored in `localStorage` under `onebody.locale`; on load the app uses a valid stored value, otherwise the browser language (`es` or `es-*` → Spanish), otherwise English. Storage read/write failures are ignored and the app falls back to detection.
