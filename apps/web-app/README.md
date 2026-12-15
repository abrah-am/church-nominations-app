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

- `src/app` — application composition
- `src/i18n` — English and Spanish message resources
- `src/lib/utils.ts` — shadcn-compatible `cn` helper
- `src/index.css` and `components.json` — Tailwind and shadcn-compatible styling foundation

The default page follows the browser language for Spanish (`es` or `es-*`) and otherwise uses English. There is no language selector yet.
