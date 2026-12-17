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
- `src/features/auth` — sign-in page (`LoginPage`), form validation (`login-validation.ts`), the in-memory auth session (`auth-session.ts`), `AuthProvider`/`useAuth`, the `RequireAuth` route guard, runtime account validation (`account.ts`), API origin policy (`api-origin.ts`) and safe return paths (`return-path.ts`)
- `src/components/ui` — shadcn-compatible primitives (`button`, `sheet`, `input`, `label`) reused selectively from the reference app
- `src/i18n` — English and Spanish message resources plus `LocaleProvider` (locale state, persistence and `document.lang` sync), `useMessages` / `useLocale` / `useSetLocale`, and the shared `LanguageSelector`
- `src/lib/utils.ts` — shadcn-compatible `cn` helper
- `src/index.css` and `components.json` — Tailwind and shadcn-compatible styling foundation

## Routes

- `/login` — sign-in page rendered outside the shell (no sidebar). Valid submissions call the local API (see [Local authentication](#local-authentication-development-only)). Authenticated visits redirect to the default route.
- `/nominations` — default destination (`/` and unknown paths redirect here); requires sign-in
- `/settings` — requires sign-in

Unauthenticated access to any shell route redirects to `/login` and renders no protected content. After sign-in the app returns to the requested known route (`/nominations` or `/settings`), otherwise `/nominations`. Both destinations are placeholders. Desktop (≥1024px) shows a fixed left sidebar; narrower widths replace it with an **Open navigation** button and a dismissible navigation sheet.

## Local authentication (development only)

APP-004 signs in against the existing development identity API (`GET /api/auth/me` with HTTP Basic authorization, served by the `dev` profile). This is a **local development integration only**; production authentication is SEC-001.

```sh
# 1. Database and API (apps/api)
docker compose up -d db
./gradlew devBootRun          # http://localhost:8080, profile "dev"

# 2. Web app (apps/web-app)
npm run dev                   # http://localhost:5173 (the API's default allowed CORS origin)
```

- Register a disposable account with `POST /api/auth/register` (JSON `email`, `password`); never use real accounts or data.
- `VITE_API_ORIGIN` (optional) sets the API origin. It must be exactly a plain-HTTP loopback origin (`http://localhost:<port>`, `http://127.0.0.1:<port>` or `http://[::1]:<port>`) with no path, query, fragment or user info; the default is `http://localhost:8080`. If the API runs elsewhere, set the API's `CORS_ALLOWED_ORIGIN` to the web app origin. Any other value disables sign-in (fail closed) and nothing is sent.
- Production builds (`npm run build` → `import.meta.env.DEV` false) never transmit credentials; the login page reports that sign-in is unavailable.
- Credentials are sent only to the configured origin with `credentials: 'omit'`, `redirect: 'error'` and `cache: 'no-store'`, and are kept only in a private in-memory closure (`auth-session.ts`). The UI receives the safe account (`id`, `email`, nullable `church`) and the `signIn`/`signOut`/`authenticatedFetch` actions, never the raw credentials. Nothing is written to `localStorage`, `sessionStorage`, cookies, URLs or logs; only the language preference is stored.
- Reloading the page ends the session and requires signing in again. **Sign out** (sidebar and mobile navigation sheet) clears the account and credentials, aborts pending requests and returns to `/login`. A `401` from an authenticated API call clears the session; `403` is not treated as authorization.
- Limitations: the Basic credentials live in page memory for the whole session (any script in the page could use them), the connection is plain HTTP on loopback, there is no token expiry or server session, and the UI never infers an administrator role. Server-side authorization remains authoritative.

## Language

The header offers a native **English / Español** selector on every width, including the login page. Switching updates the UI in place (no reload or route change) and keeps `document.documentElement.lang` in sync. The chosen locale is stored in `localStorage` under `onebody.locale`; on load the app uses a valid stored value, otherwise the browser language (`es` or `es-*` → Spanish), otherwise English. Storage read/write failures are ignored and the app falls back to detection.
