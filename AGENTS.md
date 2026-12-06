# AGENTS.md — projectEVE-Web

Guidance for AI coding agents working in `projectEVE-Web/`.

## Tech Stack

- **Core:** React 19, Vite 8 (SWC), TypeScript 5.7
- **UI & Charts:** MUI v7 (`@mui/material`, `@mui/icons-material`, `@mui/x-date-pickers`), Emotion, Iconify, ApexCharts (`react-apexcharts`), Notistack
- **State & Data:** TanStack React Query 5, Zustand 5, Axios, Socket.IO Client 4
- **Routing & i18n:** React Router 7, i18next / `react-i18next` (`pt`, `en`, `es`)
- **Package Manager:** Yarn (`yarn@1.22.22`)

## Commands

```bash
yarn dev                   # Start Vite dev server
yarn dev:host              # Dev server accessible on local network
yarn build                 # TypeScript check (tsc) + Vite production build
yarn start                 # Preview production build
yarn lint                  # ESLint check
yarn lint:fix              # ESLint autofix
yarn fm:check              # Prettier check
yarn fm:fix                # Prettier autofix
```

## Directory Structure (`src/`)

```text
src/
├── features/        # Feature modules (auth, budget, debts, envelopes, error, goals, incomes, profile, settings, transactions)
│   └── {feature}/   # api/, components/, pages/, index.ts
├── shared/          # Cross-feature reusable ui/ and hooks/
├── pages/           # Route entry wrappers
├── sections/        # Feature views, tables, forms, cards
├── layouts/         # Dashboard, Auth, Simple, Navless layouts
├── components/      # Shared reusable UI components
├── hooks/           # Shared React Query hooks (queries/, mutations/)
├── store/           # Zustand stores (e.g., IncomeStore, SelectedMonthYearStore)
├── api/             # Axios client (client.ts) and service functions
├── routes/          # React Router config with lazy loading
├── locales/         # i18n translation files (pt, en, es)
├── theme/           # MUI theme configuration
├── context/         # React contexts
├── types/           # Shared TypeScript types
└── utils/           # Formatting and helper utilities
```

## Conventions & Rules

- **Data flow:** API Service → TanStack Query Hook (`useQuery` / `useMutation`) → Feature Component/Page → Zustand Store (only for shared client/UI state).
- **Feature organization:** Prefer placing new feature code under `src/features/{feature}/` (`api`, `components`, `pages`, `index.ts`) and shared primitives under `src/shared/`.
- **Imports:** Always use the `src/` path alias instead of deep relative paths.
- **Styling:** Use MUI `sx` prop and theme tokens; avoid inline CSS or extra CSS files.
- **Translations:** Wrap user-facing text with `useTranslation()` and update `pt`, `en`, and `es` locale files under `src/locales/`.
- **Notifications & Responsiveness:** Use `useSnackbar()` from `notistack` and MUI responsive breakpoints / `useMediaQuery`.
- **Routes:** User-facing routes are in Portuguese (e.g., `/`, `/envelopes`, `/transferencia`, `/renda`, `/configuracoes`, `/perfil`, `/entrar`, `/cadastro`, `/completar-cadastro`).
- **Verification:** Run `yarn build` and `yarn lint` after changes.
