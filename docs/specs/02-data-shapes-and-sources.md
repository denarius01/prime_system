# 02 — Data Shapes and Sources

Everything here was read directly out of the files in `docs/`. Nothing is invented.

## A. SOA documents (the input shape)

Files: `SOA OPD NOV. 13, 2026.docx`, `SOA MEDICAL MISSION OCT. 16, 2026 - ISU ATHLETES.docx`

Structure:

```
SOA OPD NOVEMBER 13, 2026          <- title = SOA + CATEGORY + DATE
    •
ABELA, PRINCESS MICA HERNANDEZ     <- NAME, format: LAST, FIRST MIDDLE
16/F                                <- AGE/SEX as a single label
CBC, RBS, CREATININE, URINALYSIS    <- EXAMINATIONS, comma separated
    •
ACIERTO, ESTRELLITA GROSPE
67/F
TSH, FT3, FT4
```

Facts this establishes:

- `statement_of_account.category` is an event category: **"OPD"**, **"MEDICAL MISSION"**.
- `statement_of_account.date_of_soa` is the event date from the title.
- `statement_of_account.age` (varchar 5) is the **`"16/F"` label** — age and sex combined.
  It is not a number. `patient.age` (smallint) and `patient.sex` are the normalised pair.
- The SOA document carries **no prices**.
- Name parsing rule for import: split on the first comma → `lastName`, then `firstName` and
  `middleName` from the remainder.

## B. Billing workbook (the output shape)

File: `PASSION_20TH BILLING.xlsx` — 23 sheets.

| Sheet | Purpose |
| --- | --- |
| `PASSION PRICE LIST` | test catalog with prices |
| `CHO-SUMMARY` | summary |
| `PHC-SUMMARY` | summary |
| `PHC-11.3.2026` … `PHC-11.30.2026` | 20 daily billing sheets |

### Daily sheet layout

Header block:

```
REMITTANCE
To ensure proper credit, please enclose a copy of this statement with your check and remit to:
BANK ACCOUNT NAME:
BANK ACCOUNT NUMBER:
ALL CHECKS PAYABLE TO:
CASH ACCOUNT NAME:
```

Then the table:

```
NO. | DATE | NAME | EXAMINATIONS | PRICE | TOTAL AMOUNT | CODE
```

A patient occupies several rows: one row per examination with its price, then a row holding
the **TOTAL AMOUNT**. Dates are stored as Excel serials (`46092` = 3 Nov 2026).

Real example:

```
1. | 11/3/2026 | ABAD, DIVINE GRACE BALAIS
   | CBC                                                | 200
   | FBS, LIPID PROFILE, BUA, BUN, CREATININE, SGOT, SGPT | 1100
   | TSH                                                | 500
   | FT3                                                | 500
   | FT4                                                | 500
   | URINALYSIS                                         | 50
   | PREGNANCY TEST URINE                               | 100
   |                                                    | 2950   <- total
```

Note the second line: a **package** is billed as **one priced line whose label is the list of
component examinations**.

> **INFERRED:** `SOA OPD NOV. 13, 2026.docx` corresponds to sheet `PHC-11.13.2026`. The SOA is the
> input, the daily billing sheet is the generated output (spec feature 4). Confirm this mapping.

### Price list

Columns: `Test` | `Examination` | `Amount` | `Remarks`. `Test` is a short label, `Examination` is
the printed name.

**Packages** (one price, many components):

| Test | Components | Amount |
| --- | --- | --- |
| BLOOD CHEM PACKAGE | FBS, LIPID PROFILE, BUA, BUN, CREATININE, SGOT, SGPT | 1100 |
| ELEC PACKAGE | SODIUM, POTASSIUM, CHLORIDE, TOTAL CALCIUM | 850 |

**Single tests** (label → printed name → amount):

| Label | Examination | Amount |
| --- | --- | --- |
| CBC | CBC | 200 |
| URINALYSIS | URINALYSIS | 50 |
| FECALYSIS | FECALYSIS | 50 |
| ALBUMIN | ALBUMIN | 100 |
| FBS | FBS | 90 |
| RBS | RBS | 90 |
| FBS/RBS | RBS | 90 |
| LIPID PROFILE | LIPID PROFILE | 480 |
| TOTAL CHOLE | TOTAL CHOLESTEROL | 120 |
| TRIGLYCERIDES | TRIGLYCERIDES | 120 |
| LDL | LDL | 280 |
| URIC ACID | URIC ACID | 120 |
| MAGNESIUM | MAGNESIUM | 400 |
| HBSAG | HBSAG | 150 |
| ALKALINE PHOS | ALKALINE PHOSPHATASE | 140 |
| DENGUE DUO | DENGUE DUO | 780 |
| DENGUE NS1 | DENGUE NS1 | 700 |
| TYPHIDOT | TYPHIDOT | 780 |
| VDRL | VDRL | 150 |
| SYPHILIS | SYPHILIS | 150 |
| HIV | HIV | 250 |
| PREGNANCY TEST URINE | PREGNANCY TEST URINE | 100 |
| PREGNANCY TEST SERUM | PREGNANCY TEST SERUM | 150 |
| BLOOD TYPING | BLOOD TYPING | 100 |
| ESR | ESR | 250 |
| CRP | CRP | 600 |
| FOBT | FOBT | 300 |
| OGTT | OGTT | 700 |
| ANTI-HBS TITER | ANTI-HBS TITER | 550 |
| CT | CT | 100 |
| BT | BT | 100 |
| H PYLORI TEST | H PYLORI TEST | 600 |
| H.PYLORI | H.PYLORI | 600 |
| TROP I | TROP I | 500 |
| CK MB | CK MB | 1200 |
| LEPTOSPIRA | LEPTOSPIRA | 800 |
| AMYLASE | AMYLASE | 280 |
| BETA HCG | BETA HCG | 700 |
| BUN | BUN | 120 |
| CREATININE | CREATININE | 120 |
| SGOT | SGOT | 140 |
| SGPT | SGPT | 140 |
| POTASSIUM | POTASSIUM | 250 |
| SODIUM | SODIUM | 250 |
| CHLORIDE | CHLORIDE | 250 |
| TOTAL CALCIUM | TOTAL CALCIUM | 250 |
| IONIZED CALCIUM | IONIZED CALCIUM | 350 |
| PHOSPHORUS | PHOSPHORUS | 380 |
| TSH | TSH | 500 |
| FT3 | FT3 | 500 |
| FT4 | FT4 | 500 |
| T3 | T3 | 500 |
| T4 | T4 | 500 |
| HBA1C | HBA1C | 500 |
| PSA | PSA | 880 |
| HCV | HCV | 380 |
| HAV | HAV | 380 |
| PROTHROMBIN TIME | PROTHROMBIN TIME | 550 |
| APTT | APTT | 550 |
| CEA | CEA | 500 |

**Duplicates and aliases present in the sheet** — this matters for seeding:

- `FBS`, `RBS`, and `FBS/RBS` all exist at 90
- `H PYLORI TEST` and `H.PYLORI` both exist at 600
- `LIPID PROFILE` appears twice at 480
- `VDRL` and `SYPHILIS` both exist at 150

A seed that guards on `testName` alone will treat these as distinct tests. Decide whether they
are aliases of one test or genuinely separate rows.

## C. Lab result forms (the template catalog)

16 `.docx` files in `docs/`. These are the printable result forms, i.e. the
`medical_result_form_template` catalog.

**Common header** on every form:

```
Name:       CORPUZ, CRYSTEL FERRER
Age/Sex:    39/FEMALE          <- note: full word here, unlike the SOA's "39/F"
Requested by:
Date:       SEPTEMBER 11, 2026
```

**Common footer:** `REMARKS: Test results are rechecked and verified`

### Catalog

| File | Department heading | Column set | Rows / sections |
| --- | --- | --- | --- |
| `DENGUE TEST.docx` | SEROLOGY | TEST \| RESULT | DENGUE NS1 Ag; DENGUE IgG / IgM |
| `ELEC FORM.docx` | ELECTROLYTES | TEST \| NORMAL VALUE \| RESULT | SERUM SODIUM (135.0–145.0 mmol/L); SERUM POTASSIUM (3.50–5.00); CHLORIDE (97.0–107.0); IONIZED CALCIUM (1.10–1.34); TOTAL CALCIUM (2.30–2.70) |
| `ESR FORM.docx` | HEMATOLOGY | TEST \| REFERENCE VALUE \| RESULT | Erythrocyte Sedimentation Rate (Female 0–29, Male 0–22 mm/hr) |
| `FECALYSIS, FOBT FORM.docx` | FECALYSIS | section-based, no table | COLOR; CONSISTENCY; MICROSCOPIC ANALYSIS: PUS CELL (0–2/HPF), RBC (0–1/HPF), BACTERIA, OVA or PARASITE |
| `HBA1C FORM.docx` | CHEMISTRY | TEST \| REFERENCE VALUE \| RESULT | Hemoglobin A1c (<6.5%) |
| `HBsAg, HAV, HCV, Maternity package FORM.docx` | SEROLOGY | TEST \| RESULT | HEPATITIS Bs ANTIGEN SCREENING; HEPATITIS A VIRUS (HAV) SCREENING TEST — **multiple patient blocks in one file** |
| `OGTT FORM (1).docx` | CLINICAL CHEMISTRY | TEST \| REFERENCE VALUES \| UNIT \| RESULT | FBS (3.89–6.1 mmol/L); 1ST HOUR (<10.00); 2ND HOUR (<9.00) |
| `PREGNANCY TEST FORM.docx` | MISCELLANEOUS | TEST \| SPECIMEN \| RESULT | PREGNANCY TEST (URINE) |
| `PSA.docx` | SEROLOGY | TEST \| REFERENCE VALUE \| RESULT | PROSTATE SPECIFIC ANTIGEN (<4 ng/ml) + NOTE block |
| `PT, PTT FORM.docx` | HEMATOLOGY | TEST \| REFERENCE VALUES \| RESULT | PROTHROMBIN TIME (10.0–14 SEC.); INR (0.7–1.3); PERCENT ACTIVITY (70–120%); PARTIAL THROMBOPLASTIN TIME (22–38 SEC.) + NOTE block |
| `SANTIAGO PYLORI FORMAT.docx` | not captured | not captured | not captured — extract manually |
| `SEROLOGY FORM.docx` | SEROLOGY | TEST \| RESULT | HEPATITIS Bs ANTIGEN SCREENING; HIV ANTIBODY SCREENING — **multiple patient blocks** |
| `TSH FORM.docx` | SEROLOGY | TEST \| NORMAL VALUES \| UNIT \| RESULT | TSH (0.3–4.2 mIU/L); FT3 (2.8–7.1 pmol/L); FT4 (12–22 pmol/L) |
| `TYPHIDOT.docx` | SEROLOGY | TEST \| RESULT | SALMONELLA (TYPHOID) IgM / IgG |
| `UA RESULT SEPT 18.docx` | URINALYSIS | two-column section layout | Physical: Color, Clarity; Microscopic: Pus Cell (0–2/HPF), Red Blood Cell (0–1/HPF), Epithelial Cell; Chemical section |

### What the catalog proves about `form_details`

1. **Column sets vary per form.** Observed: `TEST|RESULT`, `TEST|NORMAL VALUE|RESULT`,
   `TEST|REFERENCE VALUE|RESULT`, `TEST|REFERENCE VALUES|UNIT|RESULT`, `TEST|SPECIMEN|RESULT`.
2. **Some forms are not tables at all.** UA and Fecalysis are section/label based.
3. **Optional NOTE blocks exist** (PSA, PT/PTT).
4. **Department does not identify a template.** SEROLOGY alone covers Dengue, HBsAg/HAV/HCV,
   PSA, TSH, Typhidot and the generic Serology form.
5. **Some files hold several forms for several patients** (HBsAg/HAV/HCV package, SEROLOGY).

Conclusion: `form_details` must be a **flexible JSON layout contract** that can express a header,
a department, an arbitrary column set, sections, and optional notes. A fixed-column template
model will not survive contact with these files.

## D. What the two SOA documents are for

They are the **authoritative example of the SOA output**, and — because feature 2 scrapes Google
Drive links — most likely the same shape as the files that will be scraped. The scraped source
provides name, age/sex label, and examinations; prices come from the price list, not the source.
