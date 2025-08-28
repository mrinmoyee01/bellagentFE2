# Bellagent FE2 — Frontend (Vite + React + TypeScript)

A modern, production-ready single page application for the Bellagent platform.  
It uses **Vite 6**, **React 19**, **TypeScript 5**, **Tailwind CSS 4**, **Material UI 7**, **Redux Toolkit + RTK Query**, **React Router v7**, and **Supabase** for auth/utility integrations.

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

-   **Authentication** (login, signup, reset password, profile) with typed endpoints and token handling.
-   **Role & Permission** driven navigation, route guards and element-level gates.
-   **Audit Logs** with advanced filtering, debounce search, pagination, modal details.
-   **Content Modules**: Blog & FAQ management.
-   **Subscriber Console**: Plans, subscriptions, usage, and addon management.
-   **AI Agents & Workflows**: Pages and components to initialize, configure, deploy, and inspect runs.
-   **Integrations**: Integration App SDK and provider wiring (e.g., Gmail connector).
-   **Help Center**: FAQ/Help pages and in-app chat pattern.

> Endpoint constants and modules are organized under `src/configs/endpoints.ts` and consumed by RTK Query slices.

---

## Tech Stack

-   **Core:** React 19, React Router 7, TypeScript 5, Vite 6
-   **Styling:** Tailwind CSS 4, Material UI 7, Framer Motion
-   **State:** Redux Toolkit 2 + RTK Query, redux-persist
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
  global.css                 # Tailwind layer & global styles
```

**Notable entry points**

-   `src/main.tsx` — app bootstrap
-   `src/App.tsx` — route composition
-   `src/store/slices/apiSlice.ts` — shared API layer (base URLs from env)
-   `src/configs/env.ts` — runtime configuration via `VITE_*` variables
-   `vite.config.ts` — Vite plugins, alias `@ → ./src`, build tuning

---

## Getting Started

### Prerequisites

-   **Node.js 20.x** (LTS)
-   **npm** (comes with Node)

> The CI uses Node **20**; use the same locally for parity.

### Installation

```bash
# clone the repository
git clone <repo-url>
cd <repo-folder>

# install dependencies
npm install
```

### Environment Variables

Create a `.env` file in the project root. These variables configure runtime behavior:

| Key                                    | Required | Description                                   | Example                            |
| -------------------------------------- | -------- | --------------------------------------------- | ---------------------------------- |
| `VITE_PUBLIC_APP_NAME`                 | ✅       | App display name                              | `Bellagent`                        |
| `VITE_API_BASE_URL`                    | ✅       | REST API base URL for app services            | `https://api.example.com/api/`     |
| `VITE_AI_BASE_URL`                     | ✅       | Base URL for AI-related endpoints             | `https://ai.example.com/api/`      |
| `VITE_HOMEPAGE`                        | ✅       | SPA homepage path                             | `/`                                |
| `VITE_PUBLIC_URL`                      | ✅       | Public base URL (for assets/links)            | `https://app.example.com/`         |
| `VITE_ENVIRONMENT`                     | ✅       | `development` \| `production`                 | `development`                      |
| `VITE_DEBUG`                           | ✅       | Enable debug logging (`true`/`false`)         | `false`                            |
| `VITE_SUPABASE_URL`                    | ⛔️\*    | Supabase project URL (if used)                | `https://xyz.supabase.co`          |
| `VITE_SUPABASE_ANON_KEY`               | ⛔️\*    | Supabase anon key (if used)                   | `******`                           |
| `VITE_INTEGRATION_WORKSPACE_JWT_TOKEN` | ⛔️\*    | Token for Integration App workspace (if used) | `******`                           |
| `VITE_ENCRYPTION_KEY`                  | ✅       | Base64 key used by encryption utilities       | `U29tZVNlY3JldEtleTIzNDU=`         |
| `VITE_CURRENT_URL`                     | ✅       | Current app URL                               | `https://app-staging.bellagent.ai` |

\* Marked optional if the corresponding feature is unused locally.

> All variables are read via `import.meta.env` and centralized in `src/configs/env.ts`.

### Run & Build

```bash
# start dev server
npm run dev

# type-check + production build
npm run build

# preview the built app locally
npm run preview

# lint (recommended pre-commit)
npm run lint
# auto-fix where possible
npm run lint:fix
```

**Notes**

-   SPA routing is handled by React Router; rewrite rules ensure all paths serve `index.html` in production.
-   Use `npm ci` in CI environments for reproducible installs.

---

## Routing & App Shell

-   **Alias:** Import with `@/…` mapped to `./src`.
-   **Rewrites:** Production rewrites send all requests to `/index.html` for SPA routing (also compatible with Vercel).
-   **Layouts & Outlets:** Auth and Dashboard shells live under `src/routes/outlets` and `src/components/layouts/*`.

---

## State & Data Layer

-   **RTK Query** exposes two API slices:
    -   `apiSlice` → application API (`API_BASE_URL`)
    -   `aiApiSlice` → AI API (`AI_BASE_URL`)
-   **Base Query Wrapper** injects the `Authorization: Bearer <token>` header and shows toasts on error.
-   **Auth Slice** persists user + token; a 401 on `/auth/me` triggers a safe logout & cache clear.

---

## Authentication

-   Token is stored in Redux state and mirrored to `localStorage` under the key `bellagent_token` as fallback for header injection.
-   Auth endpoints are typed and grouped under `API_AUTH_PATHS` (login, signup, forgot/reset password, profile).

---

## UI & Styling

-   **Tailwind CSS 4** via official Vite plugin for utility-first styling.
-   **Material UI 7** components for data tables, dialogs, inputs, and feedback.
-   **Framer Motion** for subtle motion.
-   **React Toastify** for non-blocking alerts.

---

## CI/CD (Staging)

-   **GitHub Actions** pipeline on the `staging` branch:
    1. **ESLint check** and **security scan**
    2. Create `.env` from repository **Variables/Secrets**
    3. **Build** with Node 20
    4. SCP deploy of `dist/` to the staging server (`/var/www/html/BELLAGENT_FE2/`)

> Slack notifications report scan results to the configured channel.

---

## Coding Standards

-   **ESLint** with React, TS, security and import-order rules.
-   Strict TS config and modern bundler options.
-   Keep features modular: endpoints in `configs`, store logic in `store`, pages in `pages`, and reusable UI in `components`.

---

## Contributing

1. Create a feature branch from `staging`.
2. `npm run lint` and fix warnings.
3. Add/adjust tests or types where relevant.
4. Open a PR to `staging` describing changes and any env/config updates.

---

## License

Copyright © 2025 Bellagent.  
All rights reserved.
