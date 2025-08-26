# Bellagent FE2 — Frontend (Vite + React + TypeScript)

A modern, production-ready single page application for the Bellagent platform. It uses Vite, React, TypeScript, Tailwind CSS, Material UI, Redux Toolkit + RTK Query, React Router, and optional Supabase/Integration SDKs.

---

## Table of Contents

-   [Features](#features)
-   [Tech Stack](#tech-stack)
-   [Project Structure](#project-structure)
-   [Getting Started](#getting-started)
    -   [Prerequisites](#prerequisites)
    -   [Installation](#installation)
    -   [Environment Variables](#environment-variables)
    -   [Run & Build](#run--build)
-   [Routing & App Shell](#routing--app-shell)
-   [State & Data Layer](#state--data-layer)
-   [Authentication](#authentication)
-   [UI & Styling](#ui--styling)
-   [CI/CD (Staging)](#cicd-staging)
-   [Coding Standards](#coding-standards)
-   [Contributing](#contributing)
-   [License](#license)

---

## Features

-   **Authentication** (login, signup, reset password, profile) with token handling.
-   **Role & Permission** driven navigation, route guards, and element-level gates.
-   **Audit Logs** with filtering, debounced search, pagination, and modal details.
-   **Content Modules**: Blog and FAQ management.
-   **Subscriber Console**: Plans, subscriptions, usage, and add-on management.
-   **AI Agents & Workflows**: Configure, deploy, and inspect runs.
-   **Integrations**: Integration App SDK and provider wiring (e.g., Gmail connector).
-   **Help Center**: FAQ/help pages and an in-app help pattern.

---

## Tech Stack

-   **Core:** React, React Router, TypeScript, Vite
-   **Styling:** Tailwind CSS, Material UI, Framer Motion
-   **State:** Redux Toolkit + RTK Query, redux-persist
-   **Forms & Validation:** react-hook-form, zod
-   **Data/Utils:** dayjs, lodash, jwt-decode
-   **Integrations:** @supabase/supabase-js, @integration-app/\*
-   **UI Utils:** lucide-react icons, react-toastify

> Versions are pinned in `package.json` for deterministic builds.

---

## Project Structure

```
src/
  components/                # Reusable UI + domain components
  configs/                   # env, endpoints, assets, menus, meta, paths
  hooks/                     # Custom hooks
  libs/                      # supabase, encryption, utils
  middleware/                # Route & permission middlewares
  pages/                     # Page-level routes (auth, dashboard, subscriber, admin, etc.)
  Providers/                 # App/Theme/Integration providers
  routes/                    # Route config & outlets
  store/                     # RTK slices, api slices, base query, persistence
  types/                     # Shared TS types & interfaces
  utils/                     # Helpers (e.g., permissions, images)
  global.css                 # Tailwind layers & global styles
```

**Notable entry points**

-   `src/main.tsx` — app bootstrap
-   `src/App.tsx` — route composition
-   `src/store/slices/apiSlice.ts` — shared API layer
-   `src/configs/env.ts` — runtime configuration via `VITE_*` variables
-   `vite.config.ts` — Vite plugins, alias `@ → ./src`, build tuning

---

## Getting Started

### Prerequisites

-   **Node.js 20.x** (LTS)
-   **npm** (bundled with Node)

> Use Node 20 locally for CI parity.

### Installation

```bash
# clone the repository
git clone <repo-url>
cd <repo-folder>

# install dependencies
npm install
```

### Environment Variables

Create a `.env` file in the project root:

| Key                                    | Required | Description                             | Example                        |
| -------------------------------------- | :------: | --------------------------------------- | ------------------------------ |
| `VITE_PUBLIC_APP_NAME`                 |    ✅    | App display name                        | `Bellagent`                    |
| `VITE_API_BASE_URL`                    |    ✅    | REST API base URL                       | `https://api.example.com/api/` |
| `VITE_AI_BASE_URL`                     |    ✅    | Base URL for AI-related endpoints       | `https://ai.example.com/api/`  |
| `VITE_HOMEPAGE`                        |    ✅    | SPA homepage path                       | `/`                            |
| `VITE_PUBLIC_URL`                      |    ✅    | Public base URL for assets/links        | `https://app.example.com/`     |
| `VITE_ENVIRONMENT`                     |    ✅    | `development` \| `production`           | `development`                  |
| `VITE_DEBUG`                           |    ✅    | Enable debug logging (`true`/`false`)   | `false`                        |
| `VITE_SUPABASE_URL`                    | Optional | Supabase project URL                    | `https://xyz.supabase.co`      |
| `VITE_SUPABASE_ANON_KEY`               | Optional | Supabase anon key                       | `******`                       |
| `VITE_INTEGRATION_WORKSPACE_JWT_TOKEN` | Optional | Token for Integration App workspace     | `******`                       |
| `VITE_ENCRYPTION_KEY`                  |    ✅    | Base64 key used by encryption utilities | `U29tZVNlY3JldEtleTIzNDU=`     |
| `VITE_CURRENT_URL`                     |    ✅    | Current app URL                         | `https://app-staging.example`  |

> All variables are read via `import.meta.env` and centralized in `src/configs/env.ts`.

### Run & Build

```bash
# start dev server
npm run dev

# type-check + production build
npm run build

# preview the built app locally
npm run preview

# lint
npm run lint
# auto-fix
npm run lint:fix
```

**Notes**

-   SPA routing is handled by React Router; production rewrites should serve `index.html` for all paths.
-   Use `npm ci` in CI for reproducible installs.

---

## Routing & App Shell

-   **Alias:** Import with `@/…` mapped to `./src`.
-   **Rewrites:** All requests → `/index.html` in production (compatible with Vercel and standard Nginx rules).
-   **Layouts & Outlets:** Auth and Dashboard shells live under `src/routes/outlets` and `src/components/layouts/*`.

---

## State & Data Layer

-   **RTK Query** exposes two API slices:
    -   `apiSlice` → application API (`API_BASE_URL`)
    -   `aiApiSlice` → AI API (`AI_BASE_URL`)
-   **Base Query Wrapper** injects `Authorization: Bearer <token>` and shows toasts on error.
-   **Auth Slice** persists user + token; a 401 on `/auth/me` triggers safe logout and cache clear.

---

## Authentication

-   Token stored in Redux and mirrored to `localStorage` (e.g., `bellagent_token`) as a fallback for header injection.
-   Auth endpoints are typed and grouped (login, signup, forgot/reset password, profile).

---

## UI & Styling

-   **Tailwind CSS** for utility-first styling.
-   **Material UI** for data tables, dialogs, inputs, and feedback.
-   **Framer Motion** for subtle motion.
-   **React Toastify** for non-blocking alerts.

---

## CI/CD (Staging)

-   Example **GitHub Actions** pipeline on the `staging` branch:
    1. Run ESLint and security scans
    2. Create `.env` from repository variables/secrets
    3. Build with Node 20
    4. Deploy `dist/` to the staging server (e.g., `/var/www/html/BELLAGENT_FE2/`)

---

## Coding Standards

-   **ESLint** with React/TS/security/import-order rules
-   Strict TS config
-   Keep features modular: endpoints in `configs`, store logic in `store`, pages in `pages`, and reusable UI in `components`.

---

## Contributing

1. Create a feature branch from `staging`.
2. `npm run lint` and fix errors.
3. Add/adjust tests or types where relevant.
4. Open a PR to `staging` describing the changes and any env/config updates.

---

## License

Copyright © 2025 Bellagent.
All rights reserved. (If an OSS license is intended, replace this section with the appropriate license text.)
