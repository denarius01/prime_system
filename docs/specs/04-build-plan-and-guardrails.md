# 04 — Build Plan and Guardrails

## Module boundaries

A module exists when two pieces of code change for **different reasons**. Not for symmetry.

| Module | Responsibility | Must not import |
| --- | --- | --- |
| `src/lib/auth/user.ts` | `createUser`, `verifyPassword`. The only place `person` rows are created and hashes compared | UI, SOA, import |
| `src/lib/db/seed.ts` | Bootstrap fixtures: one patient, the test catalog, one owner account | — |
| `src/lib/import/sheet.ts` | Fetch a source URL, parse it into plain row objects. **Pure** — no database, no Next | `db`, `schema` |
| `src/lib/import/patients.ts` | Dedupe parsed rows against existing patients, insert the missing ones. The only writer of `patient` rows | `sheet.ts` internals |
| `src/lib/soa/create.ts` | Insert `statement_of_account`, then `patient_test` lines with a price snapshot. The only writer of SOA rows | import, auth |
| `src/app/**` | Pages and server actions only. Thin | — |

Deliberately **not** built: a repository layer, a service layer, DTO mappers, a dependency
injection container, an interface for "a second sheet source", a seeder framework.

## Build order

1. **`auth/user.ts`** — `createUser` + `verifyPassword`, using **Argon2id through `hash-wasm`**.
   `argon2id` creates an encoded hash containing the algorithm, parameters, and salt;
   `argon2Verify` checks a password against it. WebAssembly avoids native build tools.
2. **`seed.ts`** — one `createUser` call for the owner, conflict-safe.
3. **Login page + one server action** — `verifyPassword`, then a signed JWT cookie created and
   verified with **`jose`**. No session table, no auth framework, no middleware yet.
4. **SOA composer** — pick a patient, tick tests, submit. This is the first real feature and the
   hub every later feature depends on.
5. **Import** — `sheet.ts` + `patients.ts` + one page. Only after the SOA screen exists, because
   the import exists to feed it.
6. **Billing document generation** — from the SOA, per spec feature 4.
7. **Templates + result forms** — only after `form_details` is designed from the 16 real forms.
8. **Dashboard, chat, notifications, masterlist** — last; each depends on the SOA existing.

### Auth dependencies

- Install **`hash-wasm`** and **`jose`**; use them only in server code.
- Start Argon2id with `memorySize: 19 * 1024`, `iterations: 2`, `parallelism: 1`, and
  `hashLength: 32`. Do not tune these casually after real accounts exist.
- Use `outputType: "encoded"` so the stored hash includes its algorithm, parameters, and salt.
  Verification then needs no manual salt handling, buffer comparison, or timing-safe code.
- Prefer `hash-wasm` over the native `argon2` package in this repository: native packages can
  require platform binaries or build approval, while WebAssembly fits the pnpm build policy.
- Keep password hashing behind `createUser` and `verifyPassword`, and token handling behind the
  session module. No other module should hash passwords or sign tokens.

## Engineering guardrails

### No transactions

`src/lib/db/db.ts` uses `drizzle-orm/neon-http`. That driver sends one HTTP request per query and
has **no session**, so `db.transaction()` throws
`No transactions support in neon-http driver`.

Consequence: multi-step writes are **not atomic**.

- SOA + its `patient_test` lines: insert the SOA first with `status = 'draft'`, then the lines.
  If the lines fail, the SOA stays `draft` and the user retries. `draft` is not `final`, so
  nothing is half-billed. Do **not** build a compensating-delete saga.
- Do **not** switch `db.ts` to the WebSocket/Pool driver merely to regain transactions in a seed
  script. That is a whole-application change for a throwaway concern.

### Idempotency without deletes

Seed and import must be re-runnable without duplicating rows.

- `patient` — insert only if the table has no rows (for the seed fixture).
- `test` — guard **per `test_name`**, not per table, so newly added catalog entries still insert.
- `person` — check by email first, then call `createUser`. `createUser` stays strict so a real
  duplicate email still throws for future callers.
- **Never delete from `person`** — `medical_result_form` references it with no `on delete` rule.
- Trade-off: editing a value in a seed does **not** update an existing row. Resetting means
  deleting that row manually. That is correct behaviour for an initialiser.

### Do not add constraints for convenience

- No unique index on `patient` just to make importing easier — two people can share a name and
  birthday.
- No unique index on `test.test_name` just to enable upserts — the price list itself contains
  aliases.

### Server-only database access

`src/lib/db/db.ts` must only be imported from Server Components, Server Actions, Route Handlers,
or Pages Router data functions. Never from a `'use client'` component.

### Environment variables

- `db.ts` reads `process.env.DATABASE_URL` and **never loads dotenv**. Next.js loads `.env.local`
  automatically; a plain `tsx` process does not.
- Therefore CLI scripts must pass `--env-file=.env.local`.
- `pnpm db:seed` already does: `pnpm dlx tsx --env-file=.env.local src/lib/db/seed.ts`.
- Do not add a second env-loading mechanism. Pick the flag or a dotenv call, never both.

### CLI script execution

- `pnpm dlx` requires the **package name first**: `dlx tsx <file>`, never `dlx <file>`.
- A script value that is a bare `.ts` path makes the shell try to execute the file, producing
  `Permission denied`. Do not "fix" that with `chmod +x`.
- Prefer `process.exitCode = 1` over `process.exit(1)` so buffered log output is not truncated.
- `tsx` does **not** resolve the `@/` tsconfig alias — use relative imports in CLI scripts.

### Known harmless warnings

- `Ignored build scripts: esbuild` from `pnpm dlx tsx` — caused by the `allowBuilds` policy in
  `pnpm-workspace.yaml`. Not a failure. Only investigate if `tsx` itself fails to start.

## Communication rules (from AGENTS.md)

- Explain the **flow first**, as a numbered or bulleted outline, **before** any code.
- Then the code, modular and decoupled.
- Then the **why**: pros, cons, tradeoffs.
- Teach the reasoning, not just the answer.
- Prefer features over lint and style cleanups unless asked.
- Least amount of solution that solves the whole problem. YAGNI is absolute.
