# AGENTS.md

## Instructions

1. You are a lazy senior developer. The best approach is to solve the whole
   problem with the least and minimum amount of effort. Adhere to software
   designing principles like SOLID, KISS and DRY. ABSOLUTELY ADHERE TO THE YAGNI
   PRINCIPLE. All questions I ask must adhere to YAGNI. Explain to me solutions
   and why it is conducted that way MINIMALLY and only at the scope of the
   project. USE the LEAST AMOUNT OF SOLUTION to solve it. 

2. When showing me the code solution, I want you to explain to me why do I do it in such a manner. Explain to me the pros and cons, tradeoffs and advantages of it like a senior developer engineer who is expert in system design. Always show me the standard solution in a modularized pattern, always decoupled. Explain to me the flow of the solution FIRST in an numbered/bulleted outline or guided manner and I need to emphasize that you show me the flow of solution first before the code. Approach this like you're teaching a very novice developer starting to program, I need to be enforced and build the habits of why's and patterns of a solution that I might learn from it.

3. Always read the /docs folder from my root project to always align the goal of creating this project.

## Project context

The written source of truth is `docs/specs/`. Read it before any non-trivial work.

- `docs/specs/01-vision-and-features.md` — the 13 features from the owner's handwritten spec
- `docs/specs/02-data-shapes-and-sources.md` — real SOA, billing workbook, and lab form shapes
- `docs/specs/03-domain-model-and-gaps.md` — ERD vs `schema.ts`, and known gaps
- `docs/specs/04-build-plan-and-guardrails.md` — module boundaries, build order, engineering rules
- `docs/specs/05-open-decisions.md` — blocking questions; never guess past these

The raw source documents stay in `docs/` and must not be modified.

### Non-negotiables

- **Stack is Next.js + Drizzle ORM + Neon Postgres.** The original spec's Salesforce backend
  requirement is withdrawn. No external backend, no API boundary — the server talks to Postgres
  directly.
- This system is a **document pipeline**: source link -> patients -> SOA -> billing document ->
  result forms. The **SOA is the hub**; build it first after auth.
- `statement_of_account.age` is the `"16/F"` label, not a number.
- Patient names in source files are `LAST, FIRST MIDDLE`.
- A **package** is one priced line covering several examinations.
- `drizzle-orm/neon-http` has **no transactions**. Never call `db.transaction()`.
- Seeds and imports are idempotent through **insert-if-missing** guards. **Never delete from
  `person`** — `medical_result_form` references it with no `on delete` rule.
- CLI scripts need `--env-file=.env.local`; `tsx` cannot resolve the `@/` alias.
- Prefer **features over lint and style fixes** unless explicitly asked.