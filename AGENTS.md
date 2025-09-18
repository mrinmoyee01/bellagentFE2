# AGENTS.md

## 1) One-page Project Summary & Architecture

**Project Type:** Vite + React (TypeScript), RTK Query-based API layer, MUI UI components, cookie-based auth/storage, Chatbot embed, CI/CD (GitHub Actions).

**High-level Architecture:**

| Layer              | Component / Service          | Responsibility                           | Important file paths (source: repo path)                                                                                                                                    |
| ------------------ | ---------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI Layer           | React Pages / Components     | Dashboard, Subscription, Agent UIs       | `src/pages/**`, `src/components/**`                                                                                                                                         |
| State Layer        | RTK Query slices             | API caching, tagging and baseQuery       | `src/store/slices/apiSlice.ts` (uses `envConfig.API_BASE_URL`) (source: repo path)                                                                                          |
| Auth & Session     | Redux slice + Cookie storage | User/token state, secure cookie handling | `src/store/slices/authSlice.ts` (reducers, `clearPersistedAuth`) (source: repo path); `src/store/cookieStorage.ts` (encrypt/decrypt, `SameSite=Strict`) (source: repo path) |
| API Contracts      | Endpoints map                | REST routes (auth, users, master-data…)  | `src/configs/endpoints.ts` (e.g. `/auth/me`) (source: repo path)                                                                                                            |
| AI / Chatbot Embed | Standalone widget            | Data feed, conversation polling          | `chat-bot/src/api.ts`, `chat-bot/src/App.tsx`, `public/embed.js` (assumption)                                                                                               |
| Env / Config       | Vite env → runtime config    | `API_BASE_URL`, `ENVIRONMENT`            | `chat-bot/src/env.ts` (API URL helpers) (assumption)                                                                                                                        |
| CI / CD            | GitHub Actions               | Lint, security, tests, deploy            | `.github/workflows/staging-pipeline.yaml` (ESLint, security scan, deploy) (source: repo path)                                                                               |

**Specific references (highlights):**

- **RTK baseQuery:** `createBaseQueryWithToast({ baseUrl: envConfig.API_BASE_URL, logUserOutOn401: true })` — `src/store/slices/apiSlice.ts` (source: repo path)
- **Auth reducers:** `logout`, `clearPersistedAuth` — `src/store/slices/authSlice.ts` (source: repo path)
- **Cookie storage (secure + SameSite):** `SameSite=Strict` setting — `src/store/cookieStorage.ts` (source: repo path)
- **Auth helpers (logout flow):** localStorage cleanup + API state reset — `src/store/authHelpers.ts` (source: repo path)
- **Endpoints:** `/auth/me` method — `src/configs/endpoints.ts` (source: repo path)

> **Note (assumption):** Backend services and database schemas are not included in this repository; the frontend calls external REST APIs. `public/embed.js` for chatbot embed is present, but server-side webhook/queue processing may live in a different repo.

---

## 2) Agent / MCP Security & Policy

**Default policy (staging-only):**

- **Execution environment:** All agents and MCP tools must run in **staging**; any write actions against production API or production origins are prohibited.
- **Access mode:** Default is **read-only**.
- **Approval workflow:** `approval_mode = true` (propose → approve → apply).

**Prohibited in production:**

- **Write endpoints (examples):** `/auth/*` (password reset/update), `/user/*` create/update/delete, `/template-engine/*` write operations. No write to production URLs or production DB is allowed. (assumption)

**Explicit user confirmation template:**

```
Confirm action:
- Intent: <what to change>
- Scope: <files/endpoints>
- Environment: staging
- Rollback: <one-liner>
Reply "APPROVE: <ticket-id>" to proceed; otherwise reply "DECLINE".
```

**Write-action workflow:**

1. **Propose:** The agent generates a diff/plan (which files/endpoints will be touched).
2. **Approve:** Nothing is executed until a human reviewer replies “APPROVE: <ticket-id>”.
3. **Apply (staging):** Only after approval, scripts/migrations are executed against staging; archive logs to `/agent-logs/<ticket-id>/apply.log`.
4. **Post-check:** Ensure lint/tests/smoke checks pass; keep rollback commands ready.

---

## 3) Codex CLI and ChatGPT-Agent Usage Patterns

### A) Read-only (Discovery)

Agent prompt example:

```
# Role: Read-only code reviewer
Goal: Identify API baseUrl, auth flow, critical endpoints.
Constraints: Do not modify files; only read & summarize with file paths/line references.
```

Example commands:

```bash
git checkout -b chore/agent-readonly
npm run lint > agent-logs/readonly/lint.log
npm run typecheck > agent-logs/readonly/typecheck.log
```

Log location: `/agent-logs/readonly/*.log` (assumption)

### B) Propose (Plan)

Agent prompt example:

```
Role: Release engineer (propose mode)
Task: Prepare a patch for cookie SameSite and logout hardening.
Outputs: unified diff, test plan, rollback steps (one-liners).
Do not apply changes.
```

Command:

```bash
codex exec --dry-run -- plan \
  --out agent-logs/plan/plan.json
```

Log/output: `/agent-logs/plan/plan.json` (assumption)

### C) Implement-after-approve (Apply on staging)

Agent prompt example:

```
Mode: implement-after-approve
Ticket: BA-123
Guardrails: staging-only; capture all stdout/stderr to /agent-logs/BA-123/
```

Commands:

```bash
npm ci
npm run build > agent-logs/BA-123/build.log 2>&1
npm test > agent-logs/BA-123/test.log 2>&1
```

**Test output examples:**

- **Pass:** `Tests:       24 passed`
- **Fail:** `● <spec> › should ...  Expected: ... Received: ...`

---

## 4) CI / GitHub Actions Gating

**Mandatory workflow gates:**

- **ESLint check** — runs on PR open/update.
- **Security scan** (ESLint rules + plugins) — blocking for deploy.
- **Deploy to staging** — only if security scan passes; build uses `.env` from CI variables/secrets, then deploy via SCP.

**Example YAML (copy-paste):**

```yaml
name: Agents Policy Gate

on:
    pull_request:
        branches: [staging]
    push:
        branches: [staging]

jobs:
    lint:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4
            - uses: actions/setup-node@v3
              with: { node-version: 20, cache: npm }
            - run: npm ci
            - run: npm run lint

    mcp_safety_check:
        needs: lint
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4
            - name: Enforce AGENTS.md policies
              run: |
                  echo "Checking staging-only & approval workflow..."
                  test -f AGENTS.md
                  grep -q "staging-only" AGENTS.md
                  grep -q "approval_mode" AGENTS.md

    tests:
        needs: mcp_safety_check
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4
            - uses: actions/setup-node@v3
              with: { node-version: 20, cache: npm }
            - run: npm ci
            - run: npm test --if-present

    deploy_staging:
        needs: tests
        if: ${{ success() }}
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v3
            - uses: actions/setup-node@v3
              with: { node-version: 20, cache: npm }
            - name: Create .env
              run: |
                  echo "VITE_PUBLIC_APP_NAME=${{ vars.VITE_PUBLIC_APP_NAME }}" >> .env
                  echo "VITE_API_BASE_URL=${{ vars.VITE_API_BASE_URL }}" >> .env
                  echo "VITE_ENVIRONMENT=staging" >> .env
            - run: npm ci && npm run build
            - name: Deploy via SCP
              uses: appleboy/scp-action@master
              with:
                  host: ${{ vars.SERVER_IP }}
                  username: ${{ vars.SERVER_UNAME }}
                  port: ${{ vars.SERVER_PORT }}
                  key: ${{ secrets.SERVER_SSH_KEY }}
                  source: "dist/**"
                  target: "/var/www/html/BELLAGENT_FE2/"
```

> **Reference:** The repository contains a staging pipeline YAML that runs ESLint → Security Scan → Deploy steps. (source: repo path)

---

## 5) Logging, Audit & Retention

- **Agent execution logs:** `/agent-logs/<ticket-id>/*` (stdout/stderr, build/test) (assumption)
- **Audit Log UI and API:** RTK Query + UI table/filter/details (see Audit Log Guide) (source: repo path)
- **Retention:** Minimum 30 days (assumption).
- **Access (who can read):** Admin/Reviewer roles; access controlled via permissions in the UI (e.g., `PERMISSION_SLUGS.AUDIT_LOGS.VIEW/MANAGE`) (source: repo path)

---

## 6) Security Checklist & Reviewer Roles

**Checklist:**

- [ ] **Secrets handling:** `.env` injected only from CI variables/secrets; no hard-coded secrets in code. (staging pipeline example) (source: repo path)
- [ ] **Cookie security:** `SameSite=Strict` and `secure` flags set in cookieStorage. (source: repo path)
- [ ] **Schema validation:** Validate API payloads (frontend Zod or backend AJV). Example (AJV):
    ```js
    // AJV example (server-side)
    const schema = { type: "object", properties: { email: { type: "string", format: "email" } }, required: ["email"] };
    ```
- [ ] **Threat modeling:** Consider auth bypass, CSRF (cookie-based), token leakage, permission escalation.
- [ ] **Pentest triggers:** Major release, any changes touching auth/payments/agent write paths, or new integrations.

**Reviewer roles:**

- **Security reviewer:** Reviews secrets, CSP/CORS, cookie flags, and write-path risk.
- **Domain reviewer:** Reviews endpoints and feature logic.
- **Release captain:** Validates CI signals, rollback readiness, and communication.

---

## 7) PR Template, Branch Naming, Rollback Plan, Manual Gate

**PR template (copy-paste):**

```md
## Summary

- What & Why:

## Changes

- Files/Endpoints touched:

## Safety

- Staging-only? Yes/No
- Affected write-paths: (list)
- Rollback: (one-liners below)

## Tests

- Lint/Typecheck:
- Unit/E2E:

## Screenshots/Logs

- Links to /agent-logs/<ticket-id>/

## Approvals

- Security Reviewer:
- Domain Reviewer:
```

**Branch naming convention:**

- `feat/<scope>-<ticket>` · `fix/<scope>-<ticket>` · `chore/<scope>-<ticket>`  
  Example: `feat/agent-policy-BA-123`

**Rollback (one-liners):**

```bash
# revert commit
git revert <sha> -m "Rollback: <ticket>"

# redeploy previous artifact
scp dist_<prev_build>.tar.gz server:/var/www/html/BELLAGENT_FE2/
ssh server 'cd /var/www/html/BELLAGENT_FE2 && tar -xzf dist_<prev_build>.tar.gz'
```

**Manual gate checklist:**

- [ ] PR description complete
- [ ] Lint/Tests green
- [ ] **staging-only** verified
- [ ] Rollback steps included
- [ ] Security & Domain approvals ✅

---

## 8) New-engineer Onboarding Runbook

1. **Clone & setup**
    ```bash
    git clone <repo>
    cd <repo>
    npm ci
    ```
2. **Environment (staging)**
    - `.env` is created in CI; locally set `VITE_API_BASE_URL` and `VITE_ENVIRONMENT=staging` (assumption).
3. **Safe test run (read-only)**

    ```bash
    npm run lint
    npm run typecheck
    npm run build
    ```

    - Lint config enforces TS/React/security rules (source: repo path)

4. **First propose→apply dry-run**

    ```bash
    codex exec --dry-run -- plan --out agent-logs/onboard/plan.json
    ```

    - No writes; plan only.

5. **Review endpoints map:** `src/configs/endpoints.ts` — auth/user paths, `/auth/me`, etc. (source: repo path)
6. **State/API basics:** `src/store/slices/apiSlice.ts` & `baseQueryWithToast` (401 → logout) (source: repo path)

---

## 9) `~/.codex/config.toml` (safe defaults)

```toml
[run]
mode = "approval"          # propose → approve → apply
environment = "staging"    # never production by default
log_dir = "/agent-logs"    # ensure writable on CI agent

[permissions]
read_only = true
allow_shell = false        # unless approved
allow_network = true       # but block prod write hosts (WAF)

[guards]
deny_patterns = [
  "*/prod/*",
  "/auth/*:POST",
  "/user/*:PUT",
  "/user/*:DELETE"
]

[review]
required_approvals = 2
```

**Quick copy-paste snippets:**

```bash
# propose only (no write)
codex exec --dry-run -- plan --out agent-logs/plan.json

# after APPROVE (staging)
npm ci && npm run build && npm test
```

---

## 10) Project-specific Guidance (file/code references)

- **API base & 401 handling:** The RTK baseQuery uses `envConfig.API_BASE_URL`; 401 triggers logout. See `src/store/slices/apiSlice.ts` (source: repo path).
- **Auth state reset on logout:** localStorage keys are removed and RTK Query state is reset — `src/store/authHelpers.ts` (source: repo path). Agents must **never** touch production cookies/localStorage.
- **Cookie security:** `SameSite=Strict` and `secure` flags configured in `src/store/cookieStorage.ts` (source: repo path). Agent configs must not override cookie policy.
- **Auth endpoints:** `/auth/me`, `/auth/login`, `/auth/signup`, etc. — defined in `src/configs/endpoints.ts`. **Writes to production are prohibited.**
- **Audit log stack:** UI table + filters + details — see `AUDIT_LOG_GUIDE.md` (architecture/feature overview). Agents must not manually delete audit entries. (source: repo path)
- **CI pipeline:** ESLint → Security Scan → Staging Deploy (with Slack notifications) — `.github/workflows/staging-pipeline.yaml` (source: repo path). Agents must deploy only to staging.
- **Assets & config:** `src/configs/assetsConfig.ts` (icons/image paths), `chat-bot/src/env.ts` (API helpers). Posting data to production origins is not allowed (assumption).

---

### Assumptions & Notes

- Backend schemas/services are not included in this repository; APIs are hosted externally.
- `public/embed.js` is used to embed the chatbot on third-party sites; any new write-scope must be verified and tested only in staging.
- `/agent-logs` is assumed writable by CI/agents.
