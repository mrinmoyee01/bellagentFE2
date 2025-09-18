# AGENTS.md

## ১) এক-পৃষ্ঠার সারসংক্ষেপ ও আর্কিটেকচার

**প্রকল্প ধরণ:** Vite + React (TypeScript), RTK Query ভিত্তিক API স্তর, MUI UI কম্পোনেন্ট, কুকি-ভিত্তিক অথ/স্টোরেজ, Chatbot এমবেড, CI/CD (GitHub Actions)।

**উচ্চ-স্তরের আর্কিটেকচার:**

| স্তর             | কম্পোনেন্ট/সার্ভিস           | দায়িত্ব                               | গুরুত্বপূর্ণ ফাইলপথ (source: repo path)                                                                                                                                                       |
| ---------------- | ---------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI Layer         | React Pages/Components       | ড্যাশবোর্ড, সাবস্ক্রিপশন, এজেন্ট UI   | `src/pages/**`, `src/components/**`                                                                                                                                                           |
| State Layer      | RTK Query Slices             | API ক্যাশিং, ট্যাগিং                  | `src/store/slices/apiSlice.ts` (baseQuery `envConfig.API_BASE_URL` সহ) fileciteturn1file0L57-L63                                                                                          |
| Auth & Session   | Redux slice + Cookie storage | ইউজার/টোকেন স্টেট, নিরাপদ কুকি        | `src/store/slices/authSlice.ts` (reducers, clearPersistedAuth) fileciteturn1file1L70-L84; `src/store/cookieStorage.ts` (encrypt/decrypt, `SameSite=Strict`) fileciteturn1file0L24-L33 |
| API Contracts    | Endpoints map                | REST paths (auth, user, master-data…) | `src/configs/endpoints.ts` (যেমন `/auth/me`) fileciteturn1file3L76-L79                                                                                                                    |
| AI/Chatbot Embed | Standalone widget            | ডেটা ফিড, কথোপকথন পোলিং               | `chat-bot/src/api.ts`, `chat-bot/src/App.tsx`, `public/embed.js` (assumption)                                                                                                                 |
| Env/Config       | Vite env → runtime config    | `API_BASE_URL`, `ENVIRONMENT`         | `chat-bot/src/env.ts` (API url helpers) (assumption)                                                                                                                                          |
| CI/CD            | GitHub Actions               | লিন্ট/সিকিউরিটি/ডিপ্লয়                | `.github/workflows/staging-pipeline.yaml` (ESLint, Slack, deploy) fileciteturn1file0L50-L56                                                                                               |

**নির্দিষ্ট রেফারেন্স (লাইন হাইলাইট):**

- **RTK baseQuery:** `createBaseQueryWithToast({ baseUrl: envConfig.API_BASE_URL, logUserOutOn401: true })` – `src/store/slices/apiSlice.ts` fileciteturn1file0L59-L63
- **Auth reducers:** `logout`, `clearPersistedAuth` – `src/store/slices/authSlice.ts` fileciteturn1file1L80-L91
- **Cookie storage (secure + SameSite):** `SameSite=Strict` সেট – `src/store/cookieStorage.ts` fileciteturn1file4L87-L94
- **Auth helpers (logout flow):** লোকালস্টোরেজ ক্লিয়ার + API state reset – `src/store/authHelpers.ts` fileciteturn1file4L38-L46
- **Endpoints:** `/auth/me` মেথডগুলো – `src/configs/endpoints.ts` fileciteturn1file3L75-L79

> **নোট (assumption):** Backend সার্ভিস ও ডাটাবেস স্কিমা এই রিপোজিটরিতে নেই; ফ্রন্টএন্ড থেকে REST API-তে কল হয়। Chatbot এমবেডের `public/embed.js` ফাইলটি রয়েছে, তবে সার্ভার-সাইড webhook/queue প্রসেসিং আরেকটি রিপোতে থাকতে পারে।

---

## ২) Agent / MCP নিরাপত্তা ও পলিসি

**ডিফল্ট নীতি (staging-only):**

- **Execution Environment:** সব এজেন্ট ও MCP টুল **staging**-এ চলবে; production API বা origin-এ write action নিষিদ্ধ।
- **Access Mode:** ডিফল্ট **read-only**।
- **Approval Workflow:** `approval_mode = true` (propose → approve → apply)।

**Prohibited (production):**

- **Write endpoints (উদাহরণ):** `/auth/*` (password reset/update), `/user/*` create/update/delete, `/template-engine/*` write অপারেশন। **Production URL** বা **prod DB**-এর কোনো write **অনুমোদিত নয়**। (assumption)

**Explicit user confirmation (template):**

```
Confirm action:
- Intent: <what to change>
- Scope: <files/endpoints>
- Environment: staging
- Rollback: <one-liner>
Reply "APPROVE: <ticket-id>" to proceed; otherwise "DECLINE".
```

**Write-action workflow:**

1. **Propose:** ডিফ/কমান্ড প্ল্যান জেনারেট করুন (কোন ফাইল/এন্ডপয়েন্ট ছোঁয়া হবে)।
2. **Approve:** মানব-রিভিউয়ার “APPROVE: <ticket-id>” না দেয়া পর্যন্ত **কিছুই** এক্সিকিউট নয়।
3. **Apply (staging):** শুধুমাত্র staging-এ স্ক্রিপ্ট/মাইগ্রেশন রান; লগ আর্কাইভ করুন `/agent-logs/<ticket-id>/apply.log`।
4. **Post-check:** লিন্ট/টেস্ট/স্মোক-চেক পাস নিশ্চিত; rollback কমান্ড প্রস্তুত রাখুন।

---

## ৩) Codex CLI ও ChatGPT-Agent ব্যবহার প্যাটার্ন

### A) **Read-only (Discovery)**

উদাহরণ এজেন্ট প্রম্পট:

```
# Role: Read-only code reviewer
Goal: Identify API baseUrl, auth flow, critical endpoints.
Constraints: Do not modify files; only read & summarize with file paths/line refs.
```

উদাহরণ কমান্ড:

```bash
git checkout -b chore/agent-readonly
npm run lint > agent-logs/readonly/lint.log
npm run typecheck > agent-logs/readonly/typecheck.log
```

লগ লোকেশন: `/agent-logs/readonly/*.log` (assumption)

### B) **Propose (Plan)**

এজেন্ট প্রম্পট:

```
Role: Release engineer (propose mode)
Task: Prepare a patch for cookie SameSite and logout hardening.
Outputs: unified diff, test plan, rollback steps (one-liners).
Do not apply changes.
```

কমান্ড:

```bash
codex exec --dry-run -- plan \
  --out agent-logs/plan/plan.json
```

লগ/আউটপুট: `/agent-logs/plan/plan.json` (assumption)

### C) **Implement-after-approve (Apply on staging)**

এজেন্ট প্রম্পট:

```
Mode: implement-after-approve
Ticket: BA-123
Guardrails: staging-only; capture all stdout/stderr to /agent-logs/BA-123/
```

কমান্ড:

```bash
npm ci
npm run build > agent-logs/BA-123/build.log 2>&1
npm test > agent-logs/BA-123/test.log 2>&1
```

**টেস্ট আউটপুট যাচাই (উদাহরণ):**

- **Pass:** `Tests:       24 passed`
- **Fail:** `● <spec> › should ...  Expected: ... Received: ...`

---

## ৪) CI / GitHub Actions গেটিং

**বাধ্যতামূলক ওয়ার্কফ্লো:**

- **ESLint Check** → PR ওপেন/আপডেটে রান।
- **Security Scan (ESLint rules + plugins)** → সফল না হলে ডিপ্লয় ব্লক হবে।
- **Deploy to Staging** → কেবল Security Scan পাস করলে, `.env` ভ্যারিয়েবল/সিক্রেট থেকে বিল্ড + SCP ডিপ্লয়। fileciteturn1file0L50-L56

**উদাহরণ YAML (কপি-পেস্ট):**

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

> **রেফারেন্স:** প্রকল্পের Real staging pipeline YAML দেখতে `.github/workflows/staging-pipeline.yaml` ফাইলে ESLint → Security Scan → Deploy স্টেপ আছে। fileciteturn1file0L50-L56

---

## ৫) লগিং, অডিট ও রিটেনশন

- **Agent execution logs:** `/agent-logs/<ticket-id>/*` (stdout/stderr, build/test) (assumption)
- **Audit Log UI ও API:** RTK Query + UI টেবিল/ফিল্টার/ডিটেইলস (see **Audit Log Guide**)। fileciteturn1file2L81-L87
- **Retention:** ন্যূনতম 30 দিন (assumption)।
- **Access (who can read):** Admin/Reviewer রোল; অ্যাক্সেস কন্ট্রোল UI-এ পারমিশন মারফত (e.g., `PERMISSION_SLUGS.AUDIT_LOGS.VIEW/MANAGE`)। (গাইডের Permission Integration সেকশন) fileciteturn1file2L81-L87

---

## ৬) Security checklist ও রিভিউয়ার রোলস

**Checklist:**

- [ ] **Secrets Handling:** `.env` শুধুমাত্র CI ভ্যার/সিক্রেটস থেকে ইনজেক্ট; কোডে হার্ডকোড নয়। (staging-pipeline env creation দেখুন) fileciteturn1file0L50-L56
- [ ] **Cookie Security:** `SameSite=Strict`, `secure` ফ্ল্যাগ দিয়ে সেট (cookieStorage) fileciteturn1file4L87-L94
- [ ] **Schema Validation:** API payload (ফ্রন্ট-এন্ডে Zod/বা ব্যাকএন্ডে AJV) – উদাহরণ (AJV) (assumption):
    ```js
    // AJV example (server-side)
    const schema = { type: "object", properties: { email: { type: "string", format: "email" } }, required: ["email"] };
    ```
- [ ] **Threat Modelling:** Auth bypass, CSRF (cookie-based), Token leakage, Permission escalation।
- [ ] **Pentest Triggers:** বড় রিলিজ, Auth/Payments/Agents write-path touch, নতুন ইন্টিগ্রেশন যোগ।

**Reviewer Roles:**

- **Security Reviewer:** Secrets, CSP/CORS, cookie flags, write-path risk।
- **Domain Reviewer:** Endpoints/feature logic।
- **Release Captain:** CI signals, rollback readiness, comms।

---

## ৭) PR টেমপ্লেট, ব্রাঞ্চ-নামকরণ কনভেনশন, রোলব্যাক প্ল্যান (one-line steps কপি-পেস্ট), এবং ম্যানুয়াল-গেট চেকলিস্ট।

**PR Template (কপি-পেস্ট):**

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

**ব্রাঞ্চ নাম কনভেনশন:**

- `feat/<scope>-<ticket>` · `fix/<scope>-<ticket>` · `chore/<scope>-<ticket>`  
  উদা: `feat/agent-policy-BA-123`

**রোলব্যাক (one-liners):**

```bash
# revert commit
git revert <sha> -m "Rollback: <ticket>"

# redeploy previous artifact
scp dist_<prev_build>.tar.gz server:/var/www/html/BELLAGENT_FE2/
ssh server 'cd /var/www/html/BELLAGENT_FE2 && tar -xzf dist_<prev_build>.tar.gz'
```

**ম্যানুয়াল-গেট চেকলিস্ট:**

- [ ] PR description সম্পূর্ণ
- [ ] Lint/Tests সবুজ
- [ ] **staging-only** নিশ্চিৎ
- [ ] Rollback steps অন্তর্ভুক্ত
- [ ] Security & Domain approvals ✅

---

## ৮) New-engineer onboarding runbook (step-by-step) — environment setup, safe test run, first propose→apply dry-run।

1. **Clone & Setup**
    ```bash
    git clone <repo>
    cd <repo>
    npm ci
    ```
2. **Environment (staging)**
    - `.env` auto-created in CI; লোকালে `VITE_API_BASE_URL`, `VITE_ENVIRONMENT=staging` সেট করুন (assumption)।
3. **Safe test run (read-only)**

    ```bash
    npm run lint
    npm run typecheck
    npm run build
    ```

    - লিন্ট কনফিগে TS/React/Security rules প্রযোজ্য (eslint config) fileciteturn1file2L25-L37

4. **First propose→apply dry-run**

    ```bash
    codex exec --dry-run -- plan --out agent-logs/onboard/plan.json
    ```

    - কোনো write নয়; শুধুই পরিকল্পনা।

5. **Review endpoints map:** `src/configs/endpoints.ts` – auth/user paths, `/auth/me` ইত্যাদি। fileciteturn1file3L67-L78
6. **State/API basics:** `src/store/slices/apiSlice.ts` & `baseQueryWithToast` (401→logout) fileciteturn1file0L59-L63

---

## ৯) `~/.codex/config.toml`-এর কনফিগ উদাহরণ (safe defaults) এবং AGENTS.md-এর প্রয়োজনীয় অংশগুলির দ্রুত কপি-পেস্ট স্নিপেট।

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

**দ্রুত কপি-পেস্ট স্নিপেট:**

```bash
# propose only (no write)
codex exec --dry-run -- plan --out agent-logs/plan.json

# after APPROVE (staging)
npm ci && npm run build && npm test
```

---

## ১০) Project-specific নির্দেশনা: AGENTS.md-এ রিপোজিটর থেকে পাওয়া স্পেসিফিক ফাইল/কোড অংশগুলোর রেফারেন্স ব্যবহার করে (উদাহরণ: “আপনার `server/routes/auth.js`-এ login endpoint আছে — agent কখনো token-write করবে না; see `server/routes/auth.js: L10-L38`”) — যেখানে লাইন নং না জানা যায় সেখানে ফাইলপাথ স্পষ্টভাবে উল্লেখ করুন।

- **API base & 401 handling:** RTK baseQuery `envConfig.API_BASE_URL` ব্যবহার করে; 401 এলে লগআউট। `src/store/slices/apiSlice.ts` দেখুন। fileciteturn1file0L59-L63
- **Auth state reset on logout:** লোকালস্টোরেজ কীগুলি মুছে, RTK Query state reset করা হয় — `src/store/authHelpers.ts`। এজেন্ট **কখনও** প্রোডাকশন কুকি/লোকালস্টোরেজ টাচ করবে না। fileciteturn1file4L38-L46
- **Cookie security:** `SameSite=Strict` ও `secure`— `src/store/cookieStorage.ts`। এজেন্ট কনফিগে কুকি-পলিসি ভাঙা যাবে না। fileciteturn1file4L87-L94
- **Auth endpoints:** `/auth/me`, `/auth/login`, `/auth/signup` ইত্যাদি — `src/configs/endpoints.ts`। **Production-এ write নিষিদ্ধ**। fileciteturn1file3L67-L79
- **Audit log stack:** UI টেবিল + ফিল্টার + ডিটেইলস — রেফারেন্স **AUDIT_LOG_GUIDE.md** (আর্কিটেকচার/ফিচার তালিকা)। এজেন্ট কোনো অডিট এন্ট্রি ম্যানুয়ালি ডিলিট করবে না। fileciteturn1file2L81-L87
- **CI pipeline:** ESLint → Security Scan → Staging Deploy (Slack নোটিফাই সহ) — `.github/workflows/staging-pipeline.yaml`। এজেন্ট ডিপ্লয় করলে **শুধু staging**-এ করবে। fileciteturn1file0L50-L56
- **Assets & Config:** `src/configs/assetsConfig.ts` (বিভিন্ন আইকন/ইমেজ পাথ), `chat-bot/src/env.ts` (API helpers) – প্রোড-অরিজিনে ডেটা পোস্ট নয় (assumption)। fileciteturn1file3L14-L21

---

### (assumption) নোটসমূহ

- Backend স্কিমা/সার্ভিস এই রিপোতে অনুপস্থিত; API endpoints অন্য সার্ভিসে হোস্টেড।
- `public/embed.js` দ্বারা তৃতীয় পক্ষ সাইটে চ্যাটবট এমবেড হয়; নিরাপত্তার কারণে **নতুন write-scope** কেবল staging এ পরীক্ষা হবে।
- `/agent-logs` ডিরেক্টরি CI এজেন্টে write-able ধরা হয়েছে।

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
