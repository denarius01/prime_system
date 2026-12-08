# 01 — Vision and Features

Source: `docs/Scan 2026-11-15 17-27.pdf`, handwritten, titled **"Project #1 (Final)"**,
system name **PRIME DIAGNOSTICS system**.

The document lists 13 numbered features plus stack and security requirements.

## Feature 1 — Automated SOA input

- Only the **patient name** is typed. Everything else auto-fills as you type.
- **Age and gender are auto-filled** from the scraped source files.
- Test selection is **checkbox-based**, to reduce or eliminate typing errors.
- A **confirmation dialog** before committing.
- SOAs are **stored per record, with name and date set automatically**.
- The SOA must be **downloadable or printable at correct size and dimensions**.
- Optional: ability to **attach comments**.
- A **"received copy"** is produced, ready to print, with an **optional edit** so individual
  patients can be inserted into that form.

## Feature 2 — Scraping sources

- Scrape and fetch patient details from **Google Drive links**.
- Links can be **added manually, changed, or edited**.
- **Multiple sources** are supported.

## Feature 3 — Insert with review

- Scraped patient details are inserted into a database.
- An **optional dialog appears before inserting**, where details such as **birthday are editable**.
- Fields must be editable before insertion.

## Feature 4 — Billing document

- After the SOA is created, the **billing document is created automatically** and stored in a
  **separate section**.
- It is **automatically templated**, **editable**, and the template itself is an editable,
  create-able form that acts as a **source of truth**.
- Billing documents are **stored automatically**.
- It must **dynamically adjust based on the SOA**.

## Feature 5 — Search and sort

- All documents must be **searchable and sortable in a very efficient manner**.

## Feature 6 — Medical result forms

- All medical forms are **automatically created per page, based on the SOA**.
- The user **only inputs the results**.
- **Medical form details cannot be changed directly — the SOA must be changed first.**
- **Automatic warning** when a result is empty or not filled.
- **Confirmation dialog** before saving.
- A **preview of the to-be-saved document** is shown. This also applies when **editing and
  deleting** a document or a page.

## Feature 7 — Accounts

- Create a **profile account with details**.
- **Role-based access**.

## Feature 8 — Custom forms

- Ability to create **custom forms** for miscellaneous cases (the document gives "CEO" as an example).

## Feature 9 — Security

- Security features are involved.

## Feature 10 — Dashboard

- Reporting: **how much sales**, **how many patients inputted per day**, and similar.
- **Only accessible by "sir maron"**, who has a **special role**.

## Feature 11 — Chat

- Chat capability, for updates and communication.

## Feature 12 — Notifications

- Notification when an SOA is **finalized and paid**.
- Notification for **chats** as well.

## Feature 13 — Masterlist

- Ability to **print a masterlist based on the SOA**, with a **tax source template**.

## Stack

The handwritten spec listed a stack marked "must adhere", including a Salesforce backend.
**The owner has since confirmed the stack actually in use, and the Salesforce requirement is
withdrawn.**

Confirmed stack:

- **Next.js 16** (App Router), React 19, TypeScript — frontend and server rendering
- **Drizzle ORM** for schema definition and queries
- **Neon PostgreSQL** through `@neondatabase/serverless`, using the `neon-http` driver
- **Tailwind CSS 4** via `@tailwindcss/turbopack`
- **pnpm** as the package manager
- `drizzle-kit` for migrations, `tsx` for CLI scripts

Still open from the original list:

- **PWA** — required by the spec, not yet addressed in the repository
- **Flutter** Android/iOS front end — explicitly *not a priority*

> There is no external backend and no API boundary. The Next.js server talks to Postgres
> directly. Do not design for a future service split. See `05-open-decisions.md`.

## Security (as written)

- "All known enterprise ways of security and restricted of data."

## The through-line

Read as a whole, the system is a **document pipeline**, not a CRUD app:

```
Google Drive source
  -> scrape patients
  -> review/edit
  -> insert into database
  -> create SOA (name + checkbox tests)
  -> auto-generate billing document
  -> auto-generate medical result forms
  -> input only the results
  -> print / download everything at correct dimensions
  -> notify on finalize + paid
  -> report on the dashboard
```

Every later feature depends on the SOA existing. That is why the SOA is the first
real feature to build after auth.
