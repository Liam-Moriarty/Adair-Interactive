# Simpro UAT data design

**Status:** waiting for the project owner's approval · **Date:** 2026-12-17

## Intent

The current portal joins two sources: Simpro and its own database. The new
portal has run on invented data until now. This feeds it the Simpro half from
Simpro UAT, the test copy, so the pages can be checked against real records
before any live connection exists.

## Goals

- Sites, training and the training parts of reports come from Simpro UAT.
- Nothing in the new portal can change anything in Simpro.
- Client data never leaves the developer's computer.
- Without the private settings, the app works exactly as it does today, on
  invented data.

## Non-goals

- Site contacts, site documents and company documents. The tools to read them
  don't exist yet. Expected in the new year.
- Live Simpro.
- Our own database for wardens, tenants, building details, equipment, diagrams
  and manuals, managers and reports. These stay invented.
- Sign-in. Until it exists, real data can't be shown online.

## Stage

The project is a Prototype, which means no real personal data. This is an
exception the project owner asked for, for testing on one computer only. Going
online with it means moving the stage first.

## Where each part comes from in UAT mode

| Part                                                            | Source                  |
| --------------------------------------------------------------- | ----------------------- |
| Sites list, search, CSV, site name and address                  | Simpro UAT              |
| Training visits, last training and exercise, the training check | Simpro UAT              |
| Upcoming visits, the notification bell                          | Simpro UAT              |
| Training Dates report, and training in the compliance reports   | Simpro UAT              |
| Diagram and manual, and their two checks                        | Invented, marked Sample |
| Building, equipment, wardens, tenants, managers                 | Invented, marked Sample |
| Site contacts, site documents, company documents                | "Not available yet"     |

## What can be changed

| Feature                             | In UAT mode                                          |
| ----------------------------------- | ---------------------------------------------------- |
| Add, edit or remove a site contact  | Shown, disabled: "Read only: this comes from Simpro" |
| Upload a site or company document   | Shown, disabled, same words                          |
| Wardens, tenants, managers, reports | Work as today, on invented data in the browser       |

Read only is enforced in the code, not by hiding buttons: the connection
accepts four named read tools and refuses any other.

## Rules for reading Simpro

- **Done training** is a job for the client that mentions "Training", has a
  completed date, and is in stage Complete or Invoiced. The current portal uses
  those two stages. In UAT almost all finished jobs have been archived (777 of
  795 since June 2023), so Archived counts too, but only when its status says
  the work was done: it mentions completed, invoice or paid, and not declined.
  Without this, declined jobs would count as training.
- **Exercise or training:** a description that mentions "evacuation exercise"
  is an exercise. One that mentions "warden training", or no exercise, is
  training. A job can be both.
- **Due** one year after it was last done. Simpro has no frequency field; the
  annual compliance report says yearly.
- **Planned visits** come from the schedules, matched to the client's training
  jobs, for the month before and the two months after today.
- **Past visits** outside that window show a date without times.
- **As at the test date:** work finished after it is still to come.
- **Only chosen fields are kept.** Descriptions, notes and prices are read on
  the server to work out the above and then dropped. They never reach the
  browser.

## Today's date

UAT holds data to about the end of 2024. Against the real date every site is
overdue and no visit is planned. A setting fixes "today" at 30 November 2024,
when 207 of the 209 sites with training had it in the year before. A banner
says so on every page.

## Safety

- It runs only under `npm run dev`. A production build and a preview ignore the
  settings, even when they are present.
- The development server listens on this computer only, not the network.
- The key, the address and the client's ID sit in `apps/web/.env.local`, which
  Git ignores. They are read on the server only.
- The connection refuses an address that isn't the UAT one.
- Answers are kept in memory for 12 hours and never written to disk. This also
  protects the daily call limit, which another project shares. A full load is
  about 65 calls and takes over a minute, because all past training is read:
  a site last trained years ago must not show as never trained.
- UAT takes at most 60 requests a minute and refuses the rest, so they are sent
  a little over a second apart, and one that fails is sent again.
- Loads run away from any page. In development React sends the browser whatever
  a page waited for, and that would include Simpro's raw answers.
- A downloaded file says in its name and first line that it is test data.
- Errors say what failed, never what was sent or received.
- Tests use invented records. No screenshots of UAT mode are saved or shared.

## Approaches

| Approach                                                | Trade-off                                                                          |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **A. Swap the data inside the existing read functions** | Pages hardly change, and invented data stays the default                           |
| B. Copy UAT into local files once, then read those      | Fast and works offline, but leaves client data on disk where it could be committed |
| C. A separate server in `apps/server`                   | Nearer to the real thing, but a lot to build for a test                            |

**Chosen:** A.
