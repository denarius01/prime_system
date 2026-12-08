# 03 — Domain Model and Gaps

Two artefacts describe the data model:

- **The ERD** — `docs/prime system.png`
- **The implementation** — `src/lib/db/schema.ts`

They do not fully agree. This file records where.

## ERD vs implementation

| ERD table | Code table | Status |
| --- | --- | --- |
| `user` | `person` | Same columns, different name. ERD: `username varchar(100)`, `email_address varchar(255)` unique, `password_hash varchar(255)`, `role` enum, `license_no?` text, `position varchar(50)`, `is_active` bool |
| `patient` | `patient` | Matches. Nullable: middle_name, suffix, birthday, age, village |
| `source_of_patients` | **missing** | ERD only. `id`, `source_link text` |
| `statement_of_account` | `statementOfAccount` | Matches. `category`, `age varchar(5)`, `date_of_soa`, `status` enum |
| `patient_test` | `patientTest` | Matches, plus a `unique(soa_id, test_id)` constraint in code |
| `test` | `test` | **PK drift** — see below |
| `medical_result_form_template` | `medicalResultFormTemplate` | Matches |
| `medical_result_form` | `medicalResultForm` | Matches, plus `unique(soa_id, template_id)` in code |

## Gap 1 — `source_of_patients` does not exist in code

The ERD has it, and spec feature 2 requires multiple editable Google Drive sources. Without it
there is nowhere to record which source a patient came from.

**Also note:** the ERD draws the relationship `source_of_patients` → `patient` as one-to-many,
but **draws no foreign key column on `patient`**. The diagram is internally inconsistent.
A column such as `patient.source_of_patients_id` is required for the relationship to exist in
Postgres.

## Gap 2 — `test` primary key drift

- **ERD:** `test_id varchar(20)` is the primary key, and `patient_test.test_id` references it.
  A short business code, e.g. `"CBC"`.
- **Code:** `id bigint generated always as identity` is the primary key, and
  `patient_test.test_id` is a bigint.

Consequence: the code cannot enforce or store a test code today. The surrogate key is a perfectly
good choice; the only question is whether test codes become a real, unique business identifier.

## Gap 3 — packages have no representation

The price list contains packages: one price covering several examinations
(`BLOOD CHEM PACKAGE` = 7 examinations at 1100; `ELEC PACKAGE` = 4 at 850). The daily billing
sheets bill a package as **one line whose label is the component list**.

The schema has `test.price` for a single test and `patient_test.price` for a line snapshot.
Nothing expresses "this line is a package made of these tests". Options are recorded in
`05-open-decisions.md`.

## Gap 4 — no "paid" concept

Spec feature 12 requires a notification when an SOA is **finalized and paid**.
`soa_status` is only `draft | final`. There is no paid state and no `paid_at`.

## Gap 5 — no SOA comments

Spec feature 1 lists optional **comments** on an SOA. No column exists.

## Gap 6 — "Requested by" has nowhere to go

Every lab form header carries `Requested by:`. `medical_result_form` has `performed_by`,
`validated_by`, `verified_by`, `updated_by` — all `person` references — but nothing for the
requesting physician.

## Gap 7 — dashboard role

Spec feature 10 restricts the dashboard to **"sir maron"** with a **special role**.
`access_role` is `admin | staff | owner`. Either a new enum value or a separate flag is needed.

## Gap 8 — result form creation is blocked

`medical_result_form.template_id` is **NOT NULL** and `verified_by` is an enum with a single
hard-coded value (`SHERYL L. RONAS`). No template rows exist yet, and `form_details` is
undesigned. **No result form can be created until templates are seeded and the JSON contract is
defined.**

## Gap 9 — PWA

The stack note requires a PWA. Nothing in the repository addresses it.

## Gap 10 — test name aliases

The price list contains near-duplicates: `FBS` / `RBS` / `FBS/RBS`, `H PYLORI TEST` / `H.PYLORI`,
`LIPID PROFILE` twice, `VDRL` / `SYPHILIS`. `test` has no unique constraint on `test_name`, so
these all become separate rows. Whether they are aliases or distinct tests is undecided.

## Constraints worth remembering

- `patient` has **no unique constraint** on anything. Re-importing duplicates patients unless
  dedupe happens in application code.
- `person.email_address` **is unique** — a real business key.
- `patient_test` is unique on `(soa_id, test_id)`.
- `medical_result_form` is unique on `(soa_id, template_id)`.
- `statement_of_account.patient_id` is **nullable**, with `on delete set null`.
- `test.medical_result_form_template_id` is **nullable**, with `on delete set null`.
- `medical_result_form`'s `person` foreign keys have **no `on delete` rule**, so deleting a
  `person` row that a form references will fail.
- `numeric` columns (`price`) map to TypeScript `string` — inserts must pass string literals.
