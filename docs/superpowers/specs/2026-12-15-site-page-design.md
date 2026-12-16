# Site page design

**Status:** draft, waiting for the project owner's approval · **Date:**
2026-12-15

The page a client owner reaches from "Open site" on the Sites page. It
follows `PRODUCT.md`, `DESIGN.md` and the validated stories in
`docs/user-stories.md` ("Site page and its tiles" and "Answers (15 Dec
2026)"). It replaces the placeholder at `/sites/{id}`.

## Intent

The owner opens one building to answer: is it compliant, and if not, what is
missing and when is the next visit? Then, now and then, they look up who the
wardens and tenants are, what equipment is on site, or fetch a document or
the annual compliance report for an auditor.

## Goals

- See the site's state and its checks with their dates (US-10, US-11).
- See the last and next training visits with chosen fields only (US-13).
- See the current evacuation diagram and emergency manual (US-15).
- See the facility, tenants, wardens, equipment and contacts (US-17, US-18,
  US-21, US-24, US-25), read only.
- Find a site document (US-27).
- Get the annual compliance report (US-12, content known from the report the
  owner supplied).

## Non-goals

- Creating, editing or deleting anything (decision 1, 15 Dec).
- Real files: the prototype has no real diagrams, manuals or documents.
- Notifications, booking training, managers, reports.

## Approaches

| Layout                      | Trade-off                                                           |
| --------------------------- | ------------------------------------------------------------------- |
| Overview plus tabs          | Status first and short pages; details sit behind a tab              |
| One long page, side index   | Nothing hidden, but very long; an index was just removed from Sites |
| Overview cards to sub-pages | Closest to the current portal's tiles (Rule 0)                      |

**Chosen (project owner, 15 Dec 2026):** overview plus tabs.

## Layout

```text
Sites › Site 8409                                   (back link, keeps the view)
Harbourside Business Park, Building C
Foreshore Drive, Port Kembla NSW 2505
[Incomplete] 2 of 3 checks met                    [Annual compliance report]
──────────────────────────────────────────────────────────────────────────
Overview  Compliance  Training  Diagram & manual  Building  People  Documents
──────────────────────────────────────────────────────────────────────────
(the chosen tab's content)
```

- The head (back link, ID, name, address, state badge, "x of 3 checks met",
  report button) is the same on every tab.
- Each tab is its own route, so it can be bookmarked and the browser's Back
  button moves between tabs: `/sites/{id}` (Overview), `/sites/{id}/compliance`,
  `/training`, `/diagram-manual`, `/building`, `/people`, `/documents`.
- The tabs are a `nav` of links with `aria-current="page"`, not ARIA tabs,
  because each is a separate page. The current one has the 2px purple
  marker under it, like the top bar.
- Below 768px the tab row scrolls sideways without a scrollbar, and the report
  button goes full width under the head.
- The top bar is the Sites layout's; "Sites" stays current.

## Tabs

### Overview

- **Checks:** four lines in a sheet, each with its mark, name, and the date
  that matters, in plain words:
  - Evacuation diagram: "Valid until 05 Sep 2029", or "Expired 05 Sep 2024",
    or "No diagram on record".
  - Emergency manual: the same.
  - Training: "Last done 24 Nov 2025 · next due 24 May 2026" or "No training
    on record".
  - Exercise: the same as training.
    The score counts diagram, manual and training (as observed on the live
    portal). The exercise line is shown but does not change the score; see open
    question 1.
- **Next visit:** the earliest upcoming visit (date, time, kind of training,
  technician, stage), or "No visit booked".
- **Building at a glance:** levels and units, tenants, wardens, equipment
  installed, each a link to its tab.
- **Contacts:** the first two site contacts (name, position), with "All
  contacts" linking to People.

### Compliance

Two tables, as on the current compliance report:

- **Diagram and manual:** type, file name, upload date, validity date, Met or
  Missing (with the mark).
- **Training and exercise:** type, last done, frequency (Annually, Semi
  annually), next due, Met or Missing.

A no-data site shows "No compliance data for this site yet" in place of the
tables.

### Training

Two lists: **Upcoming visits** (soonest first) and **Completed** (most recent
first). Each visit shows only: date, start and end time, job number, kind of
training, technician, stage, due date, and completed date when done. No job
description, hours, rates or cost centre (decision, 15 Dec). A search box
filters visits by kind of training. With none: "No visits booked" or "No
completed visits on record".

### Diagram & manual

Two groups, **Evacuation diagrams** and **Emergency procedures manual**. Each
file shows: building or unit, file name, development date, validity date, and
whether it is still valid. "Open" is shown disabled with the hint "Files are
not available in the prototype".

### Building

- **Facility:** the current portal's fields (read 15 Dec 2026): staff on site,
  total number of levels or units, number of non-standard levels or units,
  wardens, number of tenants, tenanted levels or units, operating hours per
  weekday (a small table, "Closed" where closed), and fire control and
  facility systems (a list, or "No fire control or facility systems
  recorded").
- **Equipment:** the installed items, in the current portal's groups and
  names (read 15 Dec 2026), with "Other site equipment" as free text:
  - Command, control and communication: EWIS, OWS (Evac), OWS (Alert/Evac),
    Fire Indicator Panel, Red Manual Call Point, Emergency Call Point, Public
    Address System, Radios, Portable Evac Unit, DECT Phone, Sirens, Whistle.
  - Detection: Smoke Detectors, Thermal Detectors, Aspiration Smoke Detectors
    (ASD), Carbon Monoxide (CO) Detectors.
  - Egress: Fire Door, Smoke Door, Access Control System, Break Glass Door
    Release, External Stairs, Fire Isolated Stairs, Pressurised Fire Isolated
    Stairs, Fire Isolated Tunnel.
  - Emergency: Spill Kits, First Aid Kits.
  - First attack firefighting (FAFF): Extinguishers, Hose Reels, Hydrant,
    Blanket.
  - Suppression: Sprinkler, Drencher, Gas, Wet Chem, Mist, Foam, Dry Pipe
    Sprinkler System, Pre-Action Sprinkler System.
  - Signage: Exit Signs, Emergency Lighting.
  - Plant: Electrical Switchboard, Gas Shut-off Valves, Lifts, A/C Shut Down.
    Items not installed are listed under a closed "Not installed" disclosure per
    group.

### People

- **Wardens:** two groups. _Emergency Management Team_ (chief warden, deputy
  chief warden, communications officer) and _Emergency Control Organisation_
  by tenancy. Each warden: position, name, tenancy, level, phone, email,
  training level, training date. A table from 1024px; stacked rows below.
- **Tenants:** business name, level or unit, contact name, phone, email.
- **Site contacts:** title, name, position, department, phone, email.
- Emails are links (`mailto:`), phones are links (`tel:`). All are invented
  `.example` addresses and fake numbers in the mock data.

### Documents

Files grouped in folders by year or kind (for example "2024", "Training
records 2025"), newest folder first. A search box filters by file name. Each
file: name, folder, date, size. "Download" is disabled with the same hint as
Diagram & manual. With a search that matches nothing: "No documents match".

## Annual compliance report

The head's button opens `/sites/{id}/annual-report` inside the portal, with the
sidebar and page bar on screen only (owner, 16 Dec 2026; it was a bare page
before). On paper only the report
prints. It has no site head or tabs. It is laid out like the report the owner supplied
(a separate route group, so the Sites layout does not wrap it). The date of
review is today. The page shows: site name, address, date of review,
the four items with a tick or cross and their validity dates, an empty
recommendations box, the disclaimer text, reviewing officer, date. A "Print or save as PDF" button calls the browser's print. No PDF library is added.
The reviewing officer is an invented name in the mock data.

## Data

The data layer gets one more call, `getSiteDetail(id): Promise<SiteDetail |
undefined>`, returning the site and everything its tabs show, in one call. All
values are invented.

- **Dates follow the stored checks.** The checks stay stored as now (met or
  missing), so the Sites page and its counts do not change. Each site's dates
  are generated relative to today so they always agree with its checks: a met
  diagram is valid until a date in the future, a missing one expired in the
  past or has no file; a met training was last done within its frequency, a
  missing one longer ago or never. The generator takes "today" as an input,
  so tests fix the date. Same site, same day, same dates.
- **Sites with no compliance data** still have facility, equipment, tenants,
  wardens, contacts and documents, but no diagram or manual files, no visits
  and no compliance rows.

## Back to the list

"Back to Sites" returns to the Sites list as the person left it: the last
Sites address (view, search and the selected site, so its panel reopens) is
kept in the browser's session storage when they leave the list. Arriving from
a bookmark or a new tab, with nothing stored, it goes to `/sites`. Tab links
carry no extra query.

## States

| State     | What shows                                                        |
| --------- | ----------------------------------------------------------------- |
| Loading   | The head and tab row as skeletons, then the tab's skeleton        |
| Not found | "Site not found" with a link back to Sites                        |
| Error     | "We couldn't load this site." with "Try again"; the top bar stays |
| No data   | Dashed marks, "No compliance data for this site yet"              |
| Empty     | Each list says what is missing, for example "No tenants recorded" |

## Accessibility

WCAG 2.2 AA as in `DESIGN.md`. The tab row is a labelled `nav` ("Site
sections") with `aria-current`. Each tab's content starts with an `h2`. Tables
have real headers. Disabled buttons say why.

## Changes elsewhere

- The Sites panel's "Open site" and a row's link keep working.
- "Back to Sites" works as described under "Back to the list" (this fixes a
  deferred minor from the Sites review).
- `DESIGN.md` gains the site head, the tab row and the check lines.

## Open questions (not blocking)

1. Whether a missing exercise also costs the training point. Not shown by the
   25 sites checked. The page shows the exercise line and leaves the score on
   diagram, manual and training.
2. The annual report marked one site's exercise as not done while its
   compliance page said Yes. The two may use different rules; the prototype
   uses one rule for both.

## Left to the builder

- Component and file structure, following `CLAUDE.md`.
- How the detail mock data is generated, as long as it agrees with the checks.
- Unit tests for the date wording, the score and the grouping of documents and
  equipment.
