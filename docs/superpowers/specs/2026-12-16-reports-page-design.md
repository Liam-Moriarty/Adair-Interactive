# Reports page design

**Status:** approved by the project owner and built, 16 Dec 2026 · **Date:**
2026-12-16 · **Stories:** US-34, US-35, US-36 (see `docs/user-stories.md`,
"Reports page")

## Intent

The client owner needs one list for many buildings: who the wardens are, what
is compliant, what falls due. They make a report, read it, send it on, and come
back to it later.

## Goals

- Make a report in under a minute: what, which sites, a title.
- Read it on screen, print it or save it as PDF, and download it as CSV.
- Find a past report by its title and see at a glance what is in it.

## Non-goals

- Saving to a real system. Reports last until reload, like the other pages.
- Scheduled or emailed reports.
- Building PDF files. The browser's print does that, as for the annual report.

## Approaches

| Approach                                             | Trade-off                                                            |
| ---------------------------------------------------- | -------------------------------------------------------------------- |
| **A. A list, a form page and a report page**         | Same pattern as Managers; a report has its own address to share      |
| B. Everything on one page, the report under the form | Fewer steps, but past reports are pushed away and can't be linked to |
| C. The current table with every site name in the row | Nothing to open to see the sites; ruled out, too long to scan        |

**Chosen (project owner, 16 Dec 2026):** A.

## Pages

| Address         | What it is                                             |
| --------------- | ------------------------------------------------------ |
| `/reports`      | Past reports, newest first, with search and New report |
| `/reports/new`  | The form                                               |
| `/reports/{id}` | One report                                             |

### The list

A row: title, then its contents ("Warden list, Tenant list"), the number of
sites, the date made. Pressing the row opens it. Search by title in the page
bar. The date shows no time.

A ⋮ menu ends each row: Print or save as PDF, Download CSV, Delete (owner, 16
Dec 2026). Print opens the report and then the print window, since only an open
page can be printed. Delete names the report and its date, because titles
repeat.

### The form

1. **Title:** first, as people expect (owner, 16 Dec 2026). It fills itself in
   from the choices below ("Warden List, Dec 2026") until the person changes
   it, and a line under it says so.
2. **What to include:** the six types as tick boxes, each with a line saying
   what it lists.
3. **Sites:** the same picker as the manager form, with Select all shown.

Generate report opens the new report. At least one type, one site and a title;
errors as on the manager form.

### The report

A sheet with the title, the date, the number of sites and the logo, then one
section per type in a fixed order. Print or save as PDF, Download CSV and
Delete sit above it and don't print.

- Columns as on the current portal.
- **Compliance report:** one row per site, the four checks as marks with words.
- **Upcoming compliance report:** what runs out in the next 90 days or already
  has, soonest first: site, item, date (my call; see Open questions).
- A site with nothing to show says so ("No wardens recorded").
- CSV: one file; each row starts with the report type and the site. Types have
  different columns, so each starts with its own headings.

### Delete

Asks first: "Delete this report? You can't undo this, but you can make the same
report again."
It is then gone, as on the current portal.

## Data

A report keeps its title, types, sites and date. Its contents are worked out
from the same sample data as the site pages, so the two always agree. About 8
sample reports.

## Open questions (not blocking)

The owner accepted both as they are for the prototype (16 Dec 2026).

1. How far ahead "upcoming" looks. 90 days until Adair says otherwise.
2. Whether a past report should stay as it was on the day, or show today's
   data. The prototype shows today's data.
