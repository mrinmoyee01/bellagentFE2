# AGENTS.md

## ১) এক-পৃষ্ঠার সারসংক্ষেপ ও আর্কিটেকচার

**প্রকল্প ধরণ:** Vite + React (TypeScript), RTK Query ভিত্তিক API স্তর, MUI UI কম্পোনেন্ট, কুকি-ভিত্তিক অথ/স্টোরেজ, Chatbot এমবেড, CI/CD (GitHub Actions)।

**উচ্চ-স্তরের আর্কিটেকচার:**

| স্তর             | কম্পোনেন্ট/সার্ভিস           | দায়িত্ব                               | গুরুত্বপূর্ণ ফাইলপথ (source: repo path)                                                                                                                                   |
| ---------------- | ---------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI Layer         | React Pages/Components       | ড্যাশবোর্ড, সাবস্ক্রিপশন, এজেন্ট UI   | `src/pages/**`, `src/components/**`                                                                                                                                       |
| State Layer      | RTK Query Slices             | API ক্যাশিং, ট্যাগিং                  | `src/store/slices/apiSlice.ts` (baseQuery `envConfig.API_BASE_URL` সহ) (source: repo path)                                                                                |
| Auth & Session   | Redux slice + Cookie storage | ইউজার/টোকেন স্টেট, নিরাপদ কুকি        | `src/store/slices/authSlice.ts` (reducers, clearPersistedAuth) (source: repo path); `src/store/cookieStorage.ts` (encrypt/decrypt, `SameSite=Strict`) (source: repo path) |
| API Contracts    | Endpoints map                | REST paths (auth, user, master-data…) | `src/configs/endpoints.ts` (যেমন `/auth/me`) (source: repo path)                                                                                                          |
| AI/Chatbot Embed | Standalone widget            | ডেটা ফিড, কথোপকথন পোলিং               | `chat-bot/src/api.ts`, `chat-bot/src/App.tsx`, `public/embed.js` (assumption)                                                                                             |
| Env/Config       | Vite env → runtime config    | `API_BASE_URL`, `ENVIRONMENT`         | `chat-bot/src/env.ts` (API url helpers) (assumption)                                                                                                                      |
| CI/CD            | GitHub Actions               | লিন্ট/সিকিউরিটি/ডিপ্লয়                | `.github/workflows/staging-pipeline.yaml` (ESLint, Slack, deploy) (source: repo path)                                                                                     |

**নির্দিষ্ট রেফারেন্স (লাইন হাইলাইট):**

- **RTK baseQuery:** `createBaseQueryWithToast({ baseUrl: envConfig.API_BASE_URL, logUserOutOn401: true })` – `src/store/slices/apiSlice.ts` (source: repo path)
- **Auth reducers:** `logout`, `clearPersistedAuth` – `src/store/slices/authSlice.ts` (source: repo path)
- **Cookie storage (secure + SameSite):** `SameSite=Strict` সেট – `src/store/cookieStorage.ts` (source: repo path)
- **Auth helpers (logout flow):** লোকালস্টোরেজ ক্লিয়ার + API state reset – `src/store/authHelpers.ts` (source: repo path)
- **Endpoints:** `/auth/me` মেথড— `src/configs/endpoints.ts` (source: repo path)

> **নোট (assumption):** Backend সার্ভিস ও ডাটাবেস স্কিমা এই রিপোজিটরিতে নেই; ফ্রন্টএন্ড থেকে REST API-তে কল হয়। Chatbot এমবেডের `public/embed.js` ফাইলটি রয়েছে, তবে সার্ভার-সাইড webhook/queue প্রসেসিং আলাদা রিপোতে থাকতে পারে।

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
- **Deploy to Staging** → কেবল Security Scan পাস করলে, `.env` ভ্যারিয়েবল/সিক্রেট থেকে বিল্ড + SCP ডিপ্লয়।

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

> **রেফারেন্স:** প্রকল্পের Real staging pipeline YAML দেখলে ESLint → Security Scan → Deploy স্টেপ থাকে। (source: repo path)

---

## ৫) লগিং, অডিট ও রিটেনশন

- **Agent execution logs:** `/agent-logs/<ticket-id>/*` (stdout/stderr, build/test) (assumption)
- **Audit Log UI ও API:** RTK Query + UI টেবিল/ফিল্টার/ডিটেইলস (see **Audit Log Guide**) (source: repo path)
- **Retention:** ন্যূনতম 30 দিন (assumption)।
- **Access (who can read):** Admin/Reviewer রোল; অ্যাক্সেস কন্ট্রোল UI-এ পারমিশন মারফত (e.g., `PERMISSION_SLUGS.AUDIT_LOGS.VIEW/MANAGE`) (source: repo path)

---

## ৬) Security checklist ও রিভিউয়ার রোলস

**Checklist:**

- [ ] **Secrets Handling:** `.env` শুধুমাত্র CI ভ্যার/সিক্রেটস থেকে ইনজেক্ট; কোডে হার্ডকোড নয়। (staging pipeline example) (source: repo path)
- [ ] **Cookie Security:** `SameSite=Strict`, `secure` ফ্ল্যাগ দিয়ে সেট (cookieStorage) (source: repo path)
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

## ৭) PR টেমপ্লেট, ব্রাঞ্চ নাম, রোলব্যাক প্ল্যান, ম্যানুয়াল-গেট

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

## ৮) New-engineer onboarding runbook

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

    - লিন্ট কনফিগে TS/React/Security rules প্রযোজ্য (eslint config) (source: repo path)

4. **First propose→apply dry-run**

    ```bash
    codex exec --dry-run -- plan --out agent-logs/onboard/plan.json
    ```

    - কোনো write নয়; শুধুই পরিকল্পনা।

5. **Review endpoints map:** `src/configs/endpoints.ts` – auth/user paths, `/auth/me` ইত্যাদি। (source: repo path)
6. **State/API basics:** `src/store/slices/apiSlice.ts` & `baseQueryWithToast` (401→logout) (source: repo path)

---

## ৯) `~/.codex/config.toml` (safe defaults)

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

## ১০) Project-specific নির্দেশনা (ফাইল/কোড রেফারেন্সসহ)

- **API base & 401 handling:** RTK baseQuery `envConfig.API_BASE_URL` ব্যবহার করে; 401 এলে লগআউট। `src/store/slices/apiSlice.ts` (source: repo path)
- **Auth state reset on logout:** লোকালস্টোরেজ কীগুলি মুছে, RTK Query state reset করা হয় — `src/store/authHelpers.ts` (source: repo path)। এজেন্ট **কখনও** প্রোডাকশন কুকি/লোকালস্টোরেজ টাচ করবে না।
- **Cookie security:** `SameSite=Strict` ও `secure`— `src/store/cookieStorage.ts` (source: repo path)। এজেন্ট কনফিগে কুকি-পলিসি ভাঙা যাবে না।
- **Auth endpoints:** `/auth/me`, `/auth/login`, `/auth/signup` ইত্যাদি — `src/configs/endpoints.ts`। **Production-এ write নিষিদ্ধ**।
- **Audit log stack:** UI টেবিল + ফিল্টার + ডিটেইলস — রেফারেন্স **AUDIT_LOG_GUIDE.md** (আর্কিটেকচার/ফিচার তালিকা)। এজেন্ট কোনো অডিট এন্ট্রি ম্যানুয়ালি ডিলিট করবে না। (source: repo path)
- **CI pipeline:** ESLint → Security Scan → Staging Deploy (Slack নোটিফাই সহ) — `.github/workflows/staging-pipeline.yaml` (source: repo path)। এজেন্ট ডিপ্লয় করলে **শুধু staging**-এ করবে।
- **Assets & Config:** `src/configs/assetsConfig.ts` (বিভিন্ন আইকন/ইমেজ পাথ), `chat-bot/src/env.ts` (API helpers) – প্রোড-অরিজিনে ডেটা পোস্ট নয় (assumption).

---

### (assumption) নোটসমূহ

- Backend স্কিমা/সার্ভিস এই রিপোতে অনুপস্থিত; API endpoints অন্য সার্ভিসে হোস্টেড।
- `public/embed.js` দ্বারা তৃতীয় পক্ষ সাইটে চ্যাটবট এমবেড হয়; নিরাপত্তার কারণে **নতুন write-scope** কেবল staging এ পরীক্ষা হবে।
- `/agent-logs` ডিরেক্টরি CI এজেন্টে write-able ধরা হয়েছে.
