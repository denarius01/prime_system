# PRIME DIAGNOSTICS — Project Specs

This folder is the written source of truth for what this system is supposed to do.
It was derived from the original documents in `docs/`:

- `Scan 2026-11-15 17-27.pdf` — handwritten spec, "Project #1 (Final)"
- `prime system.png` — entity relationship diagram
- `SOA OPD NOV. 13, 2026.docx`, `SOA MEDICAL MISSION OCT. 16, 2026 - ISU ATHLETES.docx` — real SOA documents
- `PASSION_20TH BILLING.xlsx` — real billing workbook (23 sheets)
- 16 lab result form `.docx` files — the printable result form catalog

## Reading order

1. `01-vision-and-features.md` — what the owner asked for, feature by feature
2. `02-data-shapes-and-sources.md` — the exact shape of real data
3. `03-domain-model-and-gaps.md` — current schema vs the ERD, and what is missing
4. `04-build-plan-and-guardrails.md` — module boundaries, build order, engineering rules
5. `05-open-decisions.md` — questions that must be answered before specific work starts

## Rules for anyone reading this

- Where a document and the code disagree, **the documents win** for *intent* and the code wins for *current behaviour*. Record the difference in `03-domain-model-and-gaps.md` instead of silently picking one.
- Anything marked **INFERRED** was deduced from the documents, not stated in them. Confirm before building on it.
- Anything in `05-open-decisions.md` is blocking. Do not guess past it.
