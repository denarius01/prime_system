# 05 — Open Decisions

Each item blocks specific work. Do not guess past these.

## Resolved

- **Backend is Next.js + Drizzle ORM + Neon Postgres.** The handwritten spec's
  "Salesforce for backend" requirement is **withdrawn** by the owner. There is no external
  backend and no API boundary — the Next.js server talks to Postgres directly. Do not design
  for a future service split, and do not add an abstraction layer in anticipation of one.

## 1. How is a package represented?

A package is one priced line covering several examinations
(`BLOOD CHEM PACKAGE` = 7 tests at 1100; `ELEC PACKAGE` = 4 tests at 850).

Options:

- **A.** A package is one `test` row with its own price; its components live only in the printed
  label. Simple, matches how the billing sheets print, loses component-level reporting.
- **B.** A package table mapping package → component tests. Accurate, more schema, more UI.
- **C.** Expand a package into individual `patient_test` lines and allocate the price.
  Wrong for billing — the printed total would not match the price list.

**Blocks:** the SOA composer and the billing document.

## 2. What does "paid" mean?

Spec feature 12 needs a notification when an SOA is **finalized and paid**. `soa_status` is only
`draft | final`.

- Add a `paid_at` timestamp to `statement_of_account`?
- Or extend the enum to `draft | final | paid`?

**Blocks:** notifications, dashboard sales reporting.

## 3. Is `age` on the SOA the `"16/F"` label?

Strongly indicated by the SOA documents and by `age varchar(5)`. Confirm that the SOA stores the
combined label while `patient.age` + `patient.sex` hold the normalised values.

**Blocks:** SOA create/print.

## 4. Which test rows are aliases?

The price list has `FBS` / `RBS` / `FBS/RBS`, `H PYLORI TEST` / `H.PYLORI`, `LIPID PROFILE` twice,
`VDRL` / `SYPHILIS`.

- Merge into canonical tests with aliases?
- Or keep them as separate rows exactly as the sheet has them?

**Blocks:** seeding the `test` catalog, and checkbox lists in the SOA composer.

## 5. `test` primary key: surrogate or code?

The ERD uses `test_id varchar(20)` as PK. The code uses a bigint identity.

- Keep the surrogate key and add a nullable `code` column?
- Or migrate to the ERD's shape?

**Blocks:** nothing immediately. Decide before `patient_test` grows.

## 6. Do patients belong to exactly one source?

`source_of_patients` exists in the ERD but not in code, and the ERD draws no FK column on
`patient`.

- Add `patient.source_of_patients_id`?
- If so, does that become the dedupe scope for imports (a patient is unique per source)?

**Blocks:** the import module and its dedupe rule.

## 7. Where does "Requested by" live?

Every lab form header has `Requested by:`, but `medical_result_form` has no column for it.

- Add `requested_by` to `medical_result_form`?
- Or is it a free-text field inside `result_data`?

**Blocks:** result form generation.

## 8. Dashboard access for "sir maron"

Spec feature 10 says the dashboard is only accessible by **sir maron**, who has a **special role**.
`access_role` is `admin | staff | owner`.

- Add a new enum value?
- Or add a boolean flag on `person`?

**Blocks:** dashboard, and possibly the auth model.

## 9. What is the scraped source format?

Feature 2 scrapes **Google Drive links**. The SOA `.docx` files are the likely shape, but:

- Are the links Google **Docs**, Google **Sheets**, or Drive-hosted `.docx`/`.xlsx` files?
- Public/published, or private?
- Is this a one-time migration or a repeatable sync button?

**Blocks:** `import/sheet.ts` and `import/patients.ts`.

## 10. Is each SOA document one daily billing sheet?

`SOA OPD NOV. 13, 2026.docx` appears to correspond to workbook sheet `PHC-11.13.2026`.
The SOA is the input; the billing sheet is the generated output.

**Blocks:** billing document generation and the masterlist.

## 11. PWA scope

The spec's stack note requires a PWA. What is the minimum acceptable — installable manifest plus
offline shell, or full offline data entry?

**Blocks:** nothing now. Decide before any deployment work.
