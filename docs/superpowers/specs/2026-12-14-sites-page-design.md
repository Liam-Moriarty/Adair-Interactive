# Sites page design

**Status:** draft, waiting for the project owner's approval · **Date:**
2026-12-14

The first screen of the prototype: the client owner's Sites page. It follows
`PRODUCT.md` (who it is for), `DESIGN.md` (how it looks) and
`docs/user-stories.md` (what was validated). This document says how the page is
organised and how it behaves.

## Intent

A portfolio or compliance manager at a client's head office, at a desk, looks
after anything from one site to a few hundred. They open this page to answer
three questions: which of my sites have a gap, which check is missing, and
where. Then they take the answer out as a spreadsheet, or open a site.

## Goals

- See every site with its ID, name, address, three checks, state and managers
  (US-05a, US-06).
- See how many sites are missing each check, and show only those sites (new,
  N-04).
- Find a site by name or site ID (US-07, N-01).
- Show only incomplete, complete or no-data sites (N-02).
- See sites grouped by suburb and jump to a suburb (new, N-05).
- See a site's details beside the list without leaving the page (new, N-06),
  and open the site (US-10).
- Export the sites on screen as CSV (US-08, N-03).

## Non-goals

- The site page itself. A placeholder stands in for it.
- Manager and tenant views, sign-in, account and help menus.
- The other destinations (Managers, Documents, Reports, Knowledge base).
- Urgency or "due soon" states, sorting controls, editing anything.
- A database, a backend, real client data.

## Anti-goals

- A wall of coloured cards, or any state shown by colour alone.
- A page that only makes sense after reading the legend.
- Links that lead nowhere.

## Approaches

Seven ways to organise the page were sketched with the approved tokens and
shown to the project owner in two rounds:

| Layout         | What leads                                     | Trade-off                                 |
| -------------- | ---------------------------------------------- | ----------------------------------------- |
| Checks first   | Three check columns open every row             | The name starts a third of the way across |
| Plain register | The name, then the checks and state in words   | Gaps sit at the far end of long rows      |
| Search first   | A large search field                           | Weak for reading a whole portfolio        |
| By suburb      | Suburb groups with an index down the side      | Only helps people who think by place      |
| Summary first  | A total per check that filters the list        | Takes a row of space on every visit       |
| Worst first    | Groups by how many checks are missing          | Browsing for one site is slower           |
| List and panel | A list with the selected site's details beside | The list is narrower, so long names wrap  |

**Chosen (project owner, 14 Dec 2026):** List and panel, with Summary first's
three totals and By suburb's index added. The combination was drawn as one
sketch and checked at 1440 and 1280 pixels wide before this document was
written.

The picture of that sketch is
[`2026-12-14-sites-page-sketch.png`](2026-12-14-sites-page-sketch.png), beside
this document. It is the visual reference for the build. It shows one state at
one width (1440px, all sites, nothing pressed); every other state and width
follows this document and `DESIGN.md`. Where the picture and this document
differ, this document wins.

## Layout

From 1280px wide. Narrower screens are under "Responsive".

```text
+------------------------------------------------------------------------------+
| logo   Sites   Managers   Documents   Reports   Knowledge base                |
+------------------------------------------------------------------------------+
| Sites   222 sites, 169 with a check missing       legend: met, missing, none |
|                                                                              |
| +- EVACUATION DIAGRAM ----+- EMERGENCY MANUAL ------+- TRAINING ------------+ |
| | 22 sites missing it     | 31 sites missing it     | 148 sites missing it  | |
| | ==..................... | ===.................... | ===============...... | |
| +-------------------------+-------------------------+-----------------------+ |
|                                                                              |
| [ Search: name or site ID ] (All 222) (Incomplete 169) (Complete 46)         |
|                             (No data 7)                        [Export CSV]  |
|                                                                              |
| SUBURB     NEEDS WORK  +- SITE ------------- D   M   T -+ +- SITE 10388 ----+ |
| Albion Park         2  | Albion Park   2 sites          | | Name             | |
| Alexandria          2  |   Southern Homemaker ... o o ! | | Address          | |
| Banksmeadow         9  | > Illawarra Trade Par... o ! o | | 2 of 3 checks    | |
| Campbelltown        5  | Alexandria    3 sites          | | Diagram     Met  | |
| ...                    |   Eastpoint Business ... o o o | | Manual   Missing | |
|                        |   ...                          | | Training    Met  | |
|                        |                                | | Managers (4)     | |
|                        |                                | | [Open site]      | |
+------------------------+--------------------------------+-+------------------+-+
```

Three work areas sit under the toolbar: the suburb index (216px), the site
list (the rest) and the site panel (416px; 360px below 1536px). The index and
the panel stay in view while the list scrolls. The toolbar stays at the top of
the window once the page scrolls past it.

## Parts

### Top bar

The logo, then the five destinations. Only Sites is built, so the other four
are shown as unavailable: not links, Subtle Ink, with the hint "Not built
yet". There is no Help or Account control in the prototype. The first
focusable element is a "Skip to content" link.

The logo links to Sites. Its two files, the full logo and the "Ai" mark, are
copied from the project's branding notes into `apps/web/public/brand/` and
used as supplied.

### Page head

- The title "Sites".
- One sentence beside it: "222 sites, 169 with a check missing". With no gaps
  it reads "222 sites, all complete". While a view or a search is active it
  reads "Showing 12 of 222 sites", followed by a quiet "Clear filters" button.
  The sentence is announced to screen readers when it changes.
- The legend at the right: Met, Missing or out of date, No data.

### Check totals

A band of three buttons in a fixed order: evacuation diagram, emergency
manual, training. Each shows the check's name, the number of sites missing it
with the words "sites missing it", and a bar whose orange part is the share of
sites with data that are missing it.

- Pressing a total shows only the sites missing that check. Pressing it again
  returns to all sites.
- A pressed total inverts to a navy fill with white text.
- A total of zero reads "No sites missing it" and cannot be pressed.
- Sites with no compliance data count as neither met nor missing.
- The totals describe the whole portfolio. They do not change with the search.

### Toolbar

- **Search.** One field, placeholder "Name or site ID". The list filters as
  the person types; there is no Search button. A clear button appears once
  there is text, and Escape clears the field.
- **State chips.** All, Incomplete, Complete, No data, each with its count.
  One is selected at a time. The counts are for the whole portfolio, like the
  totals, and do not change with the search. A chip whose count is zero
  cannot be pressed. A chip and a search together can match nothing; the "No
  results" state covers that.
- **Export CSV.** A secondary button at the right.

### Suburb index

A list of the suburbs that have sites in the current result, A to Z, under the
headings "Suburb" and "Needs work". The number beside a suburb is how many of
its listed sites have a check missing, in Orange Ink; zero is in Subtle Ink.

- Pressing a suburb scrolls the list to that suburb's heading and moves
  keyboard focus to it.
- The suburb whose group is at the top of the list is marked as current.
- The index is for moving around. It does not filter.

### Site list

- A header with the keys Site, Diagram, Manual, Training.
- A heading per suburb with the number of its sites listed.
- Rows in name order within a suburb. A row holds the site's name, then
  "street · Site 10388", then the three marks under their keys. Each mark has
  a text equivalent such as "Emergency manual: missing".
- Clicking anywhere on a row selects the site; for the keyboard, the name
  is the link that does it. The selected row has a Canvas
  fill, a 2px purple marker on its left edge and is marked as current.
- A row shows the three marks, not the word Complete or Incomplete. The word
  is in the panel, and in the row's text for screen readers ("Incomplete, 2
  of 3 checks met").
- Long names wrap; nothing is cut off.

### Site panel

Shows the selected site. No site is selected until the person chooses one,
so the panel is not shown at first and the list takes its width. From
1024px the panel has a Close button (✕) that hides it again. (Changed 15 Dec
2026 by the project owner; earlier the first site was selected by default.)

- The key "Site 10388", the name as a heading, and the address in full.
- The state badge (Complete, Incomplete or No data) with "2 of 3 checks met"
  beside it, then one line per check with its mark and the word Met or
  Missing. A site with no data reads "No compliance data for this site yet",
  with three dashed marks.
- "Site managers", the count, and every name. With none: "No managers
  assigned."
- A primary button, "Open site", which goes to the site's own page.

### Site placeholder page

`/sites/{id}`. A back link to Sites, the site's name, ID and address, its
state badge and three checks, and one line: "The site page is the next screen
to be built." An unknown ID shows a not-found message with a link back.

## Views, search and the address bar

The page has one view at a time:

| View              | Shows                                 | Chosen with         |
| ----------------- | ------------------------------------- | ------------------- |
| All (the default) | Every site                            | The All chip        |
| Incomplete        | Sites with at least one check missing | The Incomplete chip |
| Complete          | Sites with all three checks met       | The Complete chip   |
| No data           | Sites with no compliance data         | The No data chip    |
| Missing diagram   | Sites missing the evacuation diagram  | The first total     |
| Missing manual    | Sites missing the emergency manual    | The second total    |
| Missing training  | Sites missing training                | The third total     |

- Choosing a total deselects the chips, and choosing a chip releases the
  totals.
- Search narrows whatever view is chosen. It matches when the name contains
  the text or the site ID contains it, ignoring case and extra spaces.
- The view, the search text and the selected site live in the address bar
  (`/sites?view=missing-training&q=park&site=10388`), so a view can be
  bookmarked, shared and reloaded. An unknown value falls back to the default.
- If the selected site drops out of the result, it is deselected and the
  panel closes.

## Export

Exports every site in the current view and search, in list order, whichever
suburb is in view. The file is made in the browser.

- **File name:** `adair-sites-2026-12-14.csv`, with the day's date.
- **Columns:** ID, Description, Address, City, State, Postal Code, Country,
  Evacuation diagram, Emergency manual, Training, Checks met, Compliance. The
  first seven keep the current portal's names so existing spreadsheets still
  work; "Description" is the site's name.
- **Values:** each check is Met, Missing or No data. Checks met is 0 to 3, or
  empty when there is no data. Compliance is Complete, Incomplete or No data.
- **Format:** UTF-8 with a byte-order mark, CRLF line ends, fields quoted
  whenever they hold a comma, a quote mark or a line break. A field that
  starts with `=`, `+`, `-` or `@` gets a leading apostrophe so a spreadsheet
  cannot run it as a formula.
- After the download starts, "Exported 169 sites." appears beside the button.
- With nothing listed, the button cannot be pressed.

## States

| State      | When                              | What shows                                                                                                                                |
| ---------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Loading    | The data has not arrived          | Skeletons with the real shapes: three totals, eight index lines, eight rows, the panel. The toolbar is visible and cannot be used yet     |
| Error      | The data could not be loaded      | In place of the totals and the three areas: "We couldn't load your sites." and a "Try again" button. The top bar and the title stay       |
| Empty      | The client has no sites           | "No sites yet. Sites appear here once Adair has set them up for your company. If you expected to see some, call 1300 213 000." No toolbar |
| No results | The view and search match nothing | One sheet in place of the three areas: "No sites match" and the search text, with "Clear search" and "Show all sites"                     |
| No data    | A site has no compliance data     | Dashed marks in its row, and the panel says so                                                                                            |

The prototype can show the first three on demand with `?simulate=loading`,
`?simulate=error` and `?simulate=empty`.

## Small portfolios

The extra parts appear only when they help:

- With fewer than 8 sites there are no totals, search, chips, index or suburb
  headings: only the sentence, a flat list in name order, the panel and
  Export.
- With 8 or more sites that are all in one suburb, the index and the suburb
  headings are left out and the list is flat.

## Responsive

| Width          | Layout                                                                                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| From 1280px    | Index, list and panel side by side                                                                                                                                                      |
| 1024 to 1279px | List and panel. The index is not shown (the "Jump to suburb" select was removed on 15 Dec 2026)                                                                                         |
| 768 to 1023px  | One column. The totals stay three across. A row shows the name, the street and ID, and three labelled marks. Choosing a site shows its panel in place of the list, with "Back to sites" |
| Below 768px    | As above, with the totals stacked as three rows, the search field full width, the chips scrolling sideways and Export full width                                                        |

At every width, no site is selected until the person chooses one.

## Accessibility

WCAG 2.2 AA, as in `DESIGN.md`. For this page in particular:

- Every control is reachable and usable by keyboard, with the focus ring.
- The totals and the chips say whether they are pressed.
- The list is a real table or list with headings; each mark has its text
  equivalent; the selected row is marked as current.
- The result sentence and the export message are announced when they change.
- Moving to a suburb moves focus as well as the scroll position.
- With reduced motion, scrolling to a suburb is instant.

## Data

One typed data layer, `apps/web/src/lib/data/`, with two calls: all sites, and
one site by ID. Each returns sites together with their compliance, so the page
makes one call. The page never calls the current portal.

```ts
type CheckStatus = 'met' | 'missing';

type Site = {
  id: number;
  name: string;
  address: {
    street: string;
    suburb: string;
    state: string;
    postcode: string;
    country: string;
  };
  /** null when the site has no compliance data. */
  checks: {
    diagram: CheckStatus;
    manual: CheckStatus;
    training: CheckStatus;
  } | null;
  managers: string[];
};
```

The mock data is invented and has the real proportions (counts only):

- 222 sites: 46 complete, 169 incomplete (141 with one check missing, 24 with
  two, 4 with three) and 7 with no data.
- Missing per check: diagram 22, manual 31, training 148.
- 37 suburbs in one state, the largest with 23 sites.
- Managers: none on 3 sites, otherwise 2 to 15 per site, from 55 people.
- Names of about 55 characters, up to 106. Some hold `&`, apostrophes and
  commas, some streets hold a line break, and some postcodes and countries are
  empty, so escaping and the CSV are exercised.

## Stories covered

| Story             | Where                                |
| ----------------- | ------------------------------------ |
| US-05a            | Site list, site panel (managers)     |
| US-05c            | One list, no paging                  |
| US-06a, US-06b    | Legend, check totals, panel          |
| US-07, N-01       | Search                               |
| US-08, N-03       | Export                               |
| US-10 (list part) | "Open site" and the placeholder page |
| N-02              | State chips                          |
| N-04 (new)        | Check totals as filters              |
| N-05 (new)        | Suburb groups and the index          |
| N-06 (new)        | Site panel                           |

N-04, N-05 and N-06 come from the layout the project owner chose. Their data
exists: a result per check (decision 4), a suburb on every site and the
managers (`HAR #23`, `#24–#245`). They are added to `docs/user-stories.md` when
this design is approved.

## Decisions made here, for the project owner to confirm

1. **N-02 changes.** The approved story filters "to one score". This design
   filters by state or by which check is missing, and has no score filter. The
   missing-check filter says what to arrange, which a score does not.
2. **The unbuilt destinations are shown as unavailable**, not hidden, so the
   top bar reads as designed without dead links.
3. **No Help or Account control** until their stories are validated.
4. **The CSV gains five columns, not two:** the three checks as well as the
   score and the state, because the page now shows each check.
5. **Fewer than 8 sites** is where the totals, search, chips and index drop
   away.
6. **The order is fixed:** suburbs A to Z, names A to Z within a suburb. There
   is no sort control.
7. **A row shows the three marks, not the state word.** US-05a has each site
   show COMPLETED or INCOMPLETE. Here the word is in the panel and in the
   chips, as in the chosen sketch; a row has no room for it beside the marks.

## What changes in the repository

This repository was made from a template, so two things have to give way
before the page can be built. Both are done at the scaffold step.

- **The template's guide page goes.** It is the page at `/` today, with its
  own blueprint theme. `/` sends the visitor to `/sites`. The guide
  (`apps/web/src/landing`, its tests and its styles in `globals.css`) is
  removed, as the template's own setup checklist in `README.md` asks, and
  `README.md` and `CLAUDE.md` stop describing it. `packages/ui` is left as it
  is.
- **The planning gate in `CLAUDE.md` is rewritten.** It asks for six planning
  documents under `docs/` that are still empty templates. For this project
  their place is taken by `PRODUCT.md`, `DESIGN.md`, `docs/user-stories.md` and
  the documents under `docs/superpowers/`. `CLAUDE.md` is updated to say so,
  the empty templates are removed, and its database and sign-in rules are
  marked as not applying until there is a database.

## Changes to DESIGN.md

Made with the build, once this design is approved:

- New components: the check totals (toggle buttons with a bar), the index
  (a list of jump links with a count), the site panel, and the selected row.
- The three-area layout and its widths.

## Left to the builder

- Component and file structure inside `apps/web`, following `CLAUDE.md`.
- How the mock data is generated, as long as it has the proportions above.
- Unit tests for the pure logic (views, search, counts, CSV).
- Exact skeleton shapes and transition timings, within `DESIGN.md`.
