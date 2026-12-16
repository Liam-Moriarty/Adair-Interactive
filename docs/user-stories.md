# User stories: validation against the current portal

**Screen covered:** Sites page (the first screen of the prototype) ·
**Checked:** 2026-12-14 · **Decision:** approved by the project owner on
2026-12-14, with the decisions listed below

Every user story is checked against what the current portal really does before
any code is written for it. Only stories marked **Validated** get built.

| Status           | Means                                                   | What happens next                        |
| ---------------- | ------------------------------------------------------- | ---------------------------------------- |
| **Validated**    | The current portal does this, and the evidence shows it | Can be built once approved               |
| **Inaccurate**   | The story says something the evidence contradicts       | A correction is proposed; wait for a yes |
| **Unverifiable** | Cannot be seen from the browser with the login we have  | Ask the project owner; nothing is built  |

No customer, site, address or person values appear in this document. Figures
are counts only.

## Decisions (14 Dec 2026)

Approved by the project owner. These settle what the Sites page prototype
builds.

1. **US-05b is corrected:** a site is COMPLETED at 3 of 3 and INCOMPLETE
   otherwise. The line about colours is dropped.
2. **Status codes are left out** of the prototype until the Adair Interactive
   administrator explains what codes 1, 2 and 4 mean.
3. **The three checks are** evacuation diagram, emergency manual and training,
   as seen in the 9 Dec walk-through. The live recheck is still open.
4. **The list shows which of the three checks each site is missing.** The mock
   data carries a result for each check, not only a count.
5. **The 7 sites with no compliance data** are shown as their own "No data"
   state, not as 0 of 3.
6. **Only the client owner's view is built** for now. Manager and tenant views
   wait for those logins.
7. **The CSV adds the score and the state** to today's 7 columns.
8. **New stories N-01, N-02 and N-03 are approved.** N-04, N-05 and N-06 came with the layout chosen the same day (Sites page design, 14 Dec 2026). N-02 filters by state or by missing check, not by score.

## Where the evidence comes from

| Reference     | What it is                                                                               |
| ------------- | ---------------------------------------------------------------------------------------- |
| `report §n`   | Section n of `report.md`, the reverse-engineering report of the Sites page (14 Dec 2026) |
| `HAR #n`      | Entry n (counting from 0) of `portal.har`, the network capture behind the report         |
| `page source` | The Sites page's own HTML and inline script, as captured in `HAR #0`                     |
| `vault 9 Dec` | The read-only walk-through notes of 9 Dec 2026 ("Adair Interactive portal" notes)        |
| `ev_…`        | An evidence ID from the REA tool                                                         |

`portal.har` holds real customer data. It stays on the local machine and is
ignored by git.

The counts quoted from the capture were recomputed from `portal.har` on 14 Dec
and match the report: 222 sites, the score and status-code table in
`report §6`, and one compliance call per site.

Not rechecked here: the contents of the CSV file. The capture holds the
download's headers (`HAR #248`) but not its body, so the column list and the
record count rest on `report §3.3` and `report §5`.

## Sites page stories from the vault

IDs are the vault's (`US-…` from "Adair portal - User stories (current)", with
the role card in brackets). `US-05` and `US-06` are split into parts because
their parts have different outcomes.

| ID                        | Story                                                                                                                               | Status           | Evidence                                                           | Notes                                                                                                   |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| US-05a (OWN-05)           | As a client owner, I see every site with its site ID, name, address, score out of 3, COMPLETED or INCOMPLETE, and its site managers | **Validated**    | `report §3.1`, `§3.2`, `§6`; page source; `HAR #23`, `#24–#245`    | 222 sites. COMPLETED shows only at 3 of 3 (46 sites). Details below                                     |
| US-05b (OWN-05)           | 3/3 shows green; anything less shows red or orange                                                                                  | **Inaccurate**   | `report §6`; `HAR #24–#245`; vault note "Adair branding - Colours" | The colour follows a separate status code from the server, not the score. Corrected below               |
| US-05c (OWN-05)           | All sites load on one page; no paging                                                                                               | **Validated**    | `report §4` row 6; `HAR #23`                                       | True for 222 sites. The page asks for 250 per page, so a larger client would get pages (never seen run) |
| US-06a (OWN-06)           | The score is out of three fixed checks                                                                                              | **Validated**    | `report §6`; page source                                           | "/3" is fixed in the page; the server sends a count from 0 to 3                                         |
| US-06b (OWN-06)           | The three checks are: evacuation diagram, emergency manual, training on time                                                        | **Validated**    | `vault 9 Dec`; confirmed by the project owner, 14 Dec              | Not visible on the Sites page. Seen on a site's own page on 9 Dec. The live recheck is still open       |
| US-07 (OWN-07, MGR-05)    | As a client user, I search my sites by name to find one building among hundreds                                                     | **Validated**    | `report §4` rows 1–3; page source; `HAR #246`                      | Matches the site name only. A successful name match is not in the capture yet. Details below            |
| US-08 (OWN-08)            | As a client owner, I download my site list as a spreadsheet                                                                         | **Validated**    | `report §3.3`, `§5`; `HAR #248`                                    | A CSV file with 7 columns. It always holds every site. Details below                                    |
| US-09 (MGR-04)            | As a site manager, I see only the sites I look after                                                                                | **Unverifiable** | None                                                               | Only a client owner login was studied                                                                   |
| US-10 (OWN-09), list part | As a client owner, I open a site from the list                                                                                      | **Validated**    | page source; `HAR #472`                                            | Each site links to its own page. The page itself is the next screen. Details below                      |
| TEN-02                    | As a tenant, I see whether my building is compliant                                                                                 | **Unverifiable** | None                                                               | No tenant login. Not part of the owner's Sites page                                                     |

### Details

**US-05a.** For each site the page shows the site ID, the name, the address
(street, state and postcode; the suburb is in the data but not shown), the
score, the word Completed or Incomplete, and the site managers' names.

- Managers per site: none on 3 sites, otherwise 2 to 15 names. 55 different
  people appear in total, and 7 of them are on 50 or more sites.
- 7 sites come back with no compliance data at all. The page shows them as
  "0/3 Incomplete".
- Site names are long: typically about 55 characters, up to 106.

**US-06b.** The Sites page data holds the count and nothing about which check
is met. The three names were seen on a site's own page on 9 Dec. They are not
in `report.md` or in the capture. The project owner confirmed them on 14 Dec
from that walk-through.

**US-07.** A box "Search site name..." and a Search button. The server does the
matching, on the site name only, after the button is pressed; nothing happens
while typing. Searching a site number finds nothing, and an empty result shows
"No Site Available". The capture's only search used a number, so a search that
finds sites by name has not been observed yet.

**US-08.** Columns: ID, Description (the site name), Address, City, State,
Postal Code, Country. The file holds all 222 sites whatever is in the search
box. It has no score, state or manager columns.

**US-09.** The owner's view lists each site's managers, which fits the story.
What a manager sees after signing in has never been observed.

**US-10.** The site page was seen working on 9 Dec (`vault 9 Dec`) and returned
a server error for the one site opened on 14 Dec (`report §3.4`). Both are
recorded here; the page is validated when its screen comes up.

### Correction to US-05b (approved 14 Dec 2026)

"3/3 shows green and COMPLETED; less shows red or orange and INCOMPLETE" is
replaced with:

> A site is COMPLETED when its score is 3 of 3 and INCOMPLETE otherwise. The
> current portal also colours each site by a separate status code from the
> server; what that code means is not known.

Below 3 of 3, the capture shows status code 2 on 110 sites, code 1 on 37,
code 4 on 22 and no code on 7.

The new portal shows the score and the COMPLETED / INCOMPLETE state in words.
It does not reuse the old colour-per-status scheme, and it does not use the
status code until its meaning is confirmed.

## New stories (not in the current portal)

Drafted from the improvements asked for in the task brief. The current portal
has none of these, so they cannot be validated as features. What is checked is
that the data they need exists.

| ID   | Story                                                                                                      | Evidence that the data exists                      | Status                                        |
| ---- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------- |
| N-01 | As a client user, I search by site ID as well as by name                                                   | `HAR #23`: every site has an ID and a name         | Data validated; approved 14 Dec               |
| N-02 | As a client owner, I filter the list to the sites that are not complete, or to one score                   | `HAR #24–#245`: a score from 0 to 3 for 215 sites  | Data validated; approved 14 Dec               |
| N-03 | As a client owner, the spreadsheet I download holds the sites I am looking at (search and filters applied) | `HAR #23`, `#24–#245`; today it ignores the search | Data validated; approved 14 Dec               |
| N-04 | As a client owner, I see how many sites are missing each check and show only those sites                   | `HAR #24–#245` (a result per check, decision 4)    | Added with the chosen layout; approved 14 Dec |
| N-05 | Dropped 15 Dec: sites are no longer grouped by suburb; one list in name order, as in the current portal    | `HAR #23`: every site has a suburb                 | Dropped by the project owner, 15 Dec          |
| N-06 | As a client owner, I see a site's details beside the list without leaving the page                         | `HAR #23`, `#24–#245`                              | Added with the chosen layout; approved 14 Dec |

Built in without a story of their own, as asked in the brief:

- Sites and their compliance arrive in one data call. Today the page makes one
  call for the list and one more per site: 223 calls for 222 sites
  (`report §7` row 3).
- Everything shown is escaped.
- The CSV quotes its fields properly: 88 site names contain a comma and 11
  addresses contain a line break.

## Still open

For the Adair Interactive administrator. The prototype does not depend on the
answers; each has an interim decision above.

1. **What do status codes 1, 2 and 4 mean?** The server sets them and the
   browser only shows a colour. The answer decides whether the list can show
   urgency, such as overdue or due soon.
2. **Why do 7 sites come back with no compliance data?** The current page
   shows them as "0/3 Incomplete". The answer decides whether "No data" is the
   right label.
3. **What do a site manager and a tenant see after signing in (US-09,
   TEN-02)?** This needs a manager login and a tenant login.

## Live check (14 Dec 2026)

Planned, read only: three short searches on the Sites page and opening one
site. The searches were a word typed in lower case, part of a word, and a word
that would trip the possible search fault in `report §4` row 5. The aim was to
observe a successful name match, confirm or rule out that fault, and recheck
the site page.

Outcome: **not run.** At 09:40 the portal answered the first page load with a
redirect to its login page, three hours after the capture was made, so the
session had most likely timed out. No search was sent and nothing was opened.
The browser tab was left on the login page. Evidence: `ev_85979799…` (the
attempt) and `ev_08a8e6ac…` (the tab afterwards).

To finish it: sign in again in the debug browser, then rerun the check. It
settles the gap noted on US-07, rechecks the three checks of US-06b on the
live portal, and settles the US-10 disagreement.

## Also found, not a story

- The page source holds a commented-out form for choosing a training frequency
  (semi-annually or annually) that would post to the server. It is not shown on
  the page, was never called and is not part of any story.
- The list is ordered by site ID. It has no sorting or filtering controls.
- The list and the compliance calls have no error handling: if a call fails,
  the page keeps showing its loading spinner.

# Site page and its tiles

**Checked:** 2026-12-15, live portal, read only · **Decision:** waiting for the
project owner's go-ahead

One site of the client owner login was opened, then each page its tiles link
to. Pages were only opened: no button was pressed, no form submitted, no file
downloaded. Evidence: `ev_5cc7ddb5…` (the site page) and `ev_60f9f5dc…` (the
nine linked pages and their data calls). Counts and structure only.

The site page loaded this time. On 14 Dec another site's page returned a
server error (`report §3.4`); that site was not retried.

## Stories

| ID                         | Story                                                       | Status               | Evidence                                            | Notes                                                                                                                                                                                                                                                                                                                              |
| -------------------------- | ----------------------------------------------------------- | -------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-10 (OWN-09)             | Open one page per site with everything about it             | **Validated**        | `/site/show/{ID}`                                   | Tiles: compliance snapshot (the files and training behind the score, and the score), annual compliance report, completed training (last two dates), manual and diagram, facility (number of levels and units), tenants (count), wardens (count), equipment (count installed), recent contacts (two), documents (list with folders) |
| US-11 (OWN-10)             | See the dates behind each check                             | **Validated**        | `/site/compliance/show/{ID}`                        | Two tables. Diagrams: type, file name, upload date, validity date, compliant yes/no (a row for the evacuation diagram, a row for the emergency manual). Trainings: title, last training, frequency, next due, compliant yes/no (a row for training, a row for an exercise)                                                         |
| US-12 (OWN-11)             | Download the annual compliance report                       | **Unverifiable**     | link `/site/annual-compliance-report/download/{ID}` | The link exists. The file was not downloaded, so its content is not known                                                                                                                                                                                                                                                          |
| US-13 (OWN-12)             | See the last and next training visits                       | **Validated**        | `/site/training/show/{ID}`                          | Next scheduled visits: date, time, status, job number, the full job description from the job system, and the technician. Search by training name and a CSV export (`type=simpro-download-trainings-{ID}`). The job description holds internal booking notes and service levels                                                     |
| US-15 (OWN-14)             | See the current diagram and manual                          | **Validated**        | `/site/diagram-manual/show/{ID}`                    | Two sections, evacuation diagrams and emergency procedures manual; each file is shown in the page as a PDF                                                                                                                                                                                                                         |
| US-16 (OWN-15)             | Upload a new diagram or manual                              | **Unverifiable**     | —                                                   | Not pressed (read-only rule)                                                                                                                                                                                                                                                                                                       |
| US-17 (OWN-16)             | Describe the building                                       | **Validated (view)** | `/site/settings/show/{ID}`                          | A facility settings page with an Edit link and a link to add fire control systems. Editing not tested                                                                                                                                                                                                                              |
| US-18 (OWN-17)             | See the tenants                                             | **Validated (view)** | `/site/tenant/show/{ID}`                            | Card or table view; per tenant: business name, contact name, level or unit. Create, Edit and Delete buttons (not pressed)                                                                                                                                                                                                          |
| US-21 (OWN-19)             | See the wardens                                             | **Validated (view)** | `/site/warden/show/{ID}`                            | Card or table view in two groups: Emergency Management Team (chief warden, deputy chief warden) and Emergency Control Organisation by tenancy. Create, Edit and Delete buttons (not pressed)                                                                                                                                       |
| US-24 (OWN-21)             | Record the building's safety equipment                      | **Validated (view)** | `/site/equipment-service/show/{ID}`                 | About 45 tick boxes with a Save button (not pressed); the tile counts the ticked ones                                                                                                                                                                                                                                              |
| US-25 (OWN-22)             | See the site's contacts                                     | **Validated (view)** | `/site/contact/show/{ID}`                           | Contacts with their position, for example building manager. A Create Site Contact button (not pressed)                                                                                                                                                                                                                             |
| US-27 (OWN-23)             | Get a site's documents                                      | **Validated (view)** | `/site/document/{ID}`                               | Search by document name, files grouped in folders by year and kind, a download link per file. Upload (Choose File, Upload) not pressed                                                                                                                                                                                             |
| US-19, US-22, US-26, US-28 | Add, change or remove tenants, wardens, contacts, documents | **Unverifiable**     | —                                                   | Not pressed. Contacts and documents come from the job system, so changing them could write to it                                                                                                                                                                                                                                   |

## Where the data comes from

Each page loads its data from the portal's own API after it opens:
`site/show/{ID}`, `site/site-building/{ID}`, `site/site-tenant/{ID}`,
`site/site-warden/{ID}` and `warden/{ID}` (by position),
`site/site-equipment/{ID}`, `site/contact/{ID}` and `site/attachment/{ID}`, and
`job` and `schedule` for training. The last four pass a job-system query, as on
the Sites page.

## Questions before building

1. **Can clients change anything in the new portal?** Tenants, wardens,
   equipment, contacts and documents all have create, edit or delete controls
   today. The brief has not decided this. Suggested: the prototype shows them
   read only.
2. **What does the training check count?** The compliance report has two
   training rows (training, and an exercise) but the score is out of 3. Is the
   third check met only when both are current?
3. **Can I download one annual compliance report** (a read-only file view) to
   see what it holds? Suggested: yes, one file, nothing saved in the repo.
4. **The training page shows the full job description** from the job system,
   including internal notes. Suggested: the new portal shows chosen fields
   only (date, time, kind of training, technician, status).

## Answers (15 Dec 2026)

**1. Editing.** (Replaced on 16 Dec, see "Updating a site" below.) The project
owner agreed: the prototype shows tenants,
wardens, equipment, contacts and documents read only. (This is about the new
portal; the live portal is never changed.)

**2. What the training check counts.** Checked read-only on the compliance
reports of 25 sites, against each site's score from the 13 Dec capture.
Evidence: `ev_4c7f1ed4…`. Counts only:

| What the compliance report showed                         | Sites | Score                                |
| --------------------------------------------------------- | ----- | ------------------------------------ |
| Diagram, manual, training and exercise all Yes            | 3     | 3 of 3                               |
| Diagram and manual Yes; training No, exercise Yes         | 3     | 2 of 3                               |
| Diagram and manual Yes; training not stated, exercise Yes | 1     | 2 of 3                               |
| Diagram and manual Yes; no training or exercise on record | 7     | 2 of 3                               |
| Diagram No, manual Yes; training No, exercise Yes         | 2     | 1 of 3                               |
| No diagram or manual file; training and exercise Yes      | 1     | 1 of 3                               |
| No diagram or manual file; training and exercise Yes      | 1     | 0 of 3 (likely changed since 13 Dec) |

So the score counts the diagram, the manual and the training row. A site
with an exercise but no current training loses the point. No sampled site
had current training without a current exercise, so whether a missing
exercise also loses the point is still not shown.

The annual compliance report (a PDF the owner supplied, not kept in the
repo) lists four items with a tick or cross each: diagrams valid within 5
years, emergency manual valid within 5 years, training done (annually) and
evacuation exercise done (annually), with a date for each. For one site it
marked the exercise as not done while the compliance page said Yes, so the
two pages may use different rules.

**3. Annual compliance report.** Supplied by the owner; see question 2.

**4. Training page fields.** The page reads two job-system calls. Field names
only:

- `job`: ID, Name, Description, Site (ID, Name), Stage, DueDate,
  CompletedDate.
- `schedule`: ID, Type, Reference, TotalHours, Staff (ID, Name, Type), Date,
  Blocks (StartTime, EndTime, Hrs, ScheduleRate), Project (ProjectID,
  SectionID, CostCenterID).

The free text the page prints in full is the job's Description. Suggested
fields for the new portal: date, start and end time, job number, the job's
name (kind of training), technician, stage, due date and completed date. Left
out: Description, hours, rates and cost centre.

## Not validated yet

The remaining vault stories (US-01, US-02, US-20, US-23 and US-38 to
US-40) belong to other screens: sign-in and help. The managers stories (US-31 to US-33) and the company
documents stories (US-29 and US-30) are checked in the sections below. Each of
the rest is validated when its
screen comes up.
Nothing is built for them.

# Managers page

**Checked:** 2026-12-15, live portal, read only · **Decision:** waiting for the
project owner's go-ahead

The client owner login's `/manager` page was opened, and the search box was
used once with a neutral term. Nothing else was pressed: no Create Manager,
Edit, Delete or Save, and no page link. The create form and its permission
ticks were read from the page's own HTML, where the form sits hidden until
Create Manager or Edit is pressed. Evidence: `ev_69940d67…` (page load) and
`ev_76e7e1e7…` (the search). Counts and structure only.

## Stories

| ID             | Story                                             | Status                                           | Evidence                                                   | Notes                                                                                                                                                                                                                                                                                                                                                           |
| -------------- | ------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-33 (OWN-28) | See and find my managers                          | **Validated**                                    | `/manager`, `GET /manager/get-managers`                    | Title "Site Managers". A card per manager: username, full name, email, "Accessed Sites" with a count, and "Login Access Enabled" or "Disabled". 9 cards a page, 6 pages (about 46 to 54 managers). Page 1: sites per manager from 0 to 62; 8 enabled, 1 disabled. Search box "Search manager..." filters on the server (6 pages became 2 for a two-letter term) |
| US-31 (OWN-26) | Add a site manager                                | **Validated (form)** · save **Unverifiable**     | hidden form `#manager-form` in `/manager`                  | "Create Manager" form: First Name\*, Last Name\*, Email\*, Contact Number, Username\*, Password\*, Sites to Manage\* (a search-as-you-type list of the customer's sites), Permissions\*, and "Allow Login Access". Save not pressed, so the rules it checks and what happens after (an email to the new manager?) are not known                                 |
| US-32 (OWN-27) | Choose exactly what a manager can do              | **Validated (form)** · effect **Unverifiable**   | same form                                                  | 43 permission ticks plus "Allow Login Access" (list below). What a manager then sees needs a manager login, which we do not have                                                                                                                                                                                                                                |
| N-07 (new)     | Change a manager's details, sites and permissions | **Validated (form)** · save **Unverifiable**     | Edit on each card opens the same form, filled in           | Edit pre-fills the form from data already in the page. Not pressed                                                                                                                                                                                                                                                                                              |
| N-08 (new)     | Remove a manager                                  | **Validated (exists)** · effect **Unverifiable** | page script: confirm "Yes, delete it!", then a delete call | Not pressed. Whether it removes the login or only the portal access is not known                                                                                                                                                                                                                                                                                |

### The 43 permissions, by area

| Area               | Ticks                                                               |
| ------------------ | ------------------------------------------------------------------- |
| Managers           | View Manager List                                                   |
| Compliance         | View Site Compliance Snapshot                                       |
| Annual report      | View, Download Site Annual Compliance Report                        |
| Training           | View Site Training; View Attachment List; View, Download Attachment |
| Diagram and manual | View, Add, Update                                                   |
| Facility           | View; Update Facility Information                                   |
| Tenants            | View, Add, Update, Delete                                           |
| Wardens            | View, Add, Update, Delete                                           |
| Equipment          | View, Update                                                        |
| Recent contacts    | View, Add, Update, Delete                                           |
| Site documents     | View List, View, Upload, Download, Delete                           |
| Customer documents | View List, View, Upload, Download, Delete                           |
| Knowledge base     | View List                                                           |
| Reports            | View List, View, Generate, Download, Delete                         |

Plus **Allow Login Access**, which the card shows as Enabled or Disabled.

### Found on the way, not stories

- **Paging drops the search.** A page link reloads the list without the search
  term (page script), the same flaw as the Sites list. The new portal keeps the
  search while paging.
- **What search matches** (name, username, email) can't be seen without
  printing people's details, so it was not worked out. Suggested for the new
  portal: name, username and email.
- **The card shows a count of sites, not which ones.** Seeing which sites a
  manager has needs Edit.

## Questions before building

1. **Add, Edit and Remove in the prototype.** There is no backend yet. Should
   they work on the sample data in the browser (gone on reload), or show and
   then explain they aren't available, like the file buttons?
2. **Removing a manager.** Is it "remove from the portal" (keep the person,
   turn off their login) or a full delete? The current portal says "delete".
3. **What a manager sees** after signing in (US-09 and US-32's effect) still
   needs a manager login to check. Build the owner's view only, as on the
   Sites page?

## Answers (15 Dec 2026)

1. **Add, Edit and Remove work on the sample data** in the browser. Changes
   are lost on reload; that is fine for the prototype.
2. **Removing a manager is a soft delete.** It turns off their access and takes
   them off the list, but keeps them on record. After 60 days a removed
   account is deleted for good, automatically. **The 60-day deletion is not
   built in the prototype**: it needs a real database and a scheduled job.
   Recorded here for when the database exists.
3. **Only the client owner's view is built**, as on the Sites page. What a
   manager sees after signing in stays unverified until there is a manager
   login.

With these answers US-31, US-32, US-33, N-07 and N-08 can be built on sample
data. **Built 15 Dec 2026** on sample data (`/managers`). Saving to a real system, the effect of each permission, and the 60-day
deletion wait for the backend.

# Documents page

**Checked:** 2026-12-16, live portal, read only · **Decision:** waiting for the
project owner's go-ahead

The client owner login's `/document` page was opened once and left to load.
Nothing was searched, chosen, uploaded or downloaded. How search, paging and
the empty list work was read from the page's own script. Evidence:
`ev_4c0e85e2…`. Counts and structure only.

## Stories

| ID             | Story                          | Status                                         | Evidence                                                | Notes                                                                                                                                                                                                                                                      |
| -------------- | ------------------------------ | ---------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-29 (OWN-25) | Get my company-wide documents  | **Validated** · file content **Unverifiable**  | `/document`, `GET /api/v1/frontend/customer/attachment` | Title "Documents". A card per file: an icon for its type, the file name (cut off when long) and Download. This login has 3 files. Search by file name, on the server. Page links when there are more. "No File Available" when empty. Download not pressed |
| US-30 (OWN-25) | Upload a company-wide document | **Validated (form)** · result **Unverifiable** | form posting to `/document/upload`                      | Choose File takes several files at once, then Upload. Not pressed, so limits and what happens after are not known. Files come from the job system, so an upload may write to it                                                                            |

### Found on the way, not stories

- **The upload's file picker only offers images** (`accept="image/*"`), but the
  files I could identify on the page are PDFs. It looks like a mistake.
- **Very little is shown per file:** the page asks for the ID, name and type
  only. No date, size or who added it, and no folders.
- **There is no delete button,** although managers have a "Delete Customer
  Document" permission.

## Questions before building

1. **Upload:** should it work on the sample data in the browser (gone on
   reload), as Add and Edit do for managers?
2. **Date and size:** the current page shows neither. Should the new page show
   the date added and the size, as the site's Documents tab does? The real
   system would have to supply them.
3. **Delete:** leave it out, as the current page does, or add it?

## Answers (16 Dec 2026)

The project owner said to start the page, so it follows the suggestions.
**Built 16 Dec 2026** on sample data (`/documents`).

1. **Upload works on the sample data** in the browser and is gone on reload.
2. **Date added and size are shown.** Whether the job system can supply them is
   still to be confirmed.
3. **No delete,** as on the current page.

# Notifications and account

**Decision:** added on the project owner's request, 16 Dec 2026

- **US-14, notifications:** the current portal has a bell with a list; the only
  message seen there (9 Dec) was from 2019. It was not opened again, since that
  could mark the client's messages as read. The new bell lists the soonest
  visits still to come on the sample sites. What the real system should notify
  about, and when, is still open.
- **US-03, my account:** the person's menu has My account and Log out. Log
  out opens the Coming soon page until sign-in is built; My account is below.

# Reports page

**Checked:** 2026-12-16, live portal, read only · **Decision:** waiting for the
project owner's go-ahead

The client owner login's `/report` page was loaded once, and one existing
report that holds all six types was opened to read its column names. Nothing
was generated, downloaded or deleted. The form and the delete question were
read from the page's own code. Evidence: `ev_570bfaf7…` (the list) and
`ev_1b6fbafe…` (one report). Structure and counts only.

## Stories

| ID    | Story                          | Status                                           | Evidence                    | Notes                                                                                                                                                |
| ----- | ------------------------------ | ------------------------------------------------ | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-34 | Generate a report across sites | **Validated (form)** · result **Unverifiable**   | form posting to `/report`   | Generate report opens a form: a title, sites (picked by typing to search), and six tick boxes. A report can hold several types. Generate not pressed |
| US-35 | Find and download past reports | **Validated** · file content **Unverifiable**    | `/report`, `/report/{name}` | A table: title, every site's name, contents, date generated. Open, CSV and PDF per report. 36 reports, 10 a page, no search. Download not pressed    |
| US-36 | Delete a report                | **Validated (exists)** · effect **Unverifiable** | page script                 | A delete button asks "Are you sure?" and says it can't be undone. Not pressed                                                                        |

## What each report type shows

| Type                                          | Columns                                                                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site Manager Report                           | Site, then its managers: name, phone, email                                                                                                                   |
| Warden List                                   | Per site: position, name, phone, email, location, training date, training                                                                                     |
| Tenant List                                   | Per site: tenant, location, contact name, phone, email                                                                                                        |
| Training Dates                                | Site, last and next training, last and next exercise                                                                                                          |
| Compliance Report, Upcoming Compliance Report | A table of sites against the four checks, and per site the dates behind each check. Which of the two tables belongs to which type was not clear from the page |

### Found on the way, not stories

- **Long rows:** a report on 30 sites lists all 30 names in its row, so only a
  few reports fit on a screen.
- **No search,** and titles repeat, so past reports are hard to tell apart.
- **One date format here has the time but not the time zone.**

## Answers (16 Dec 2026)

The project owner approved the design. **Built 16 Dec 2026** on sample data
(`/reports`).

1. **"Upcoming" looks 90 days ahead** and includes what is overdue, until Adair
   says otherwise.
2. **A past report shows today's data.** If clients keep reports as a record,
   the real system should store what each one said on the day.

# Knowledge base page

**Checked:** 2026-12-16, live portal, read only · **Decision:** the project
owner asked for the page, easier to read than the current one

The client owner login's knowledge base was opened and its search read.
Nothing was changed. Evidence: `ev_f7e174fb…`.

## Stories

| ID    | Story                     | Status        | Evidence                | Notes                                                                                                               |
| ----- | ------------------------- | ------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| US-37 | Searchable knowledge base | **Validated** | the page and its search | One list of 17 articles, each cut short behind Read More. Search by word. A message when nothing matches. No topics |

## Built (16 Dec 2026)

On sample data (`/knowledge-base`): four topics, a page for each answer, and
search. The facts are the current portal's, **reworded in plain language, so
Adair should check the articles before clients see them**. The places that
needed interpreting are listed in
`docs/superpowers/specs/2026-12-16-knowledge-base-design.md`.

# My account page

**Checked:** 2026-12-16, live portal, read only · **Decision:** approved by the
project owner on 2026-12-16

The client owner login's `/account` page was already open and was loaded once
more to read its forms. Nothing was typed, sent or changed. Evidence:
`ev_2a8771bf…`. Structure only.

## Stories

| ID    | Story                     | Status                                       | Evidence                                        | Notes                                                                                                                                                                                                                                                     |
| ----- | ------------------------- | -------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-03 | See and update my profile | **Validated (form)** · save **Unverifiable** | `/account`, tabs Profile and Update Information | Shows picture, customer ID, username, name, email, contact number, created and last updated. Can change username, first name, last name, contact number and the picture (Gravatar or an upload). **The email can't be changed there.** Update not pressed |
| US-04 | Change my password        | **Validated (form)** · save **Unverifiable** | tab Change Password                             | Old password, new password, confirmation. Rules: 8 characters, a lowercase letter, an uppercase letter, a number. Update not pressed                                                                                                                      |

## Built (16 Dec 2026)

On sample data (`/my-account`): photo, details and password on one page.

1. **No Gravatar.** It would send a code made from the person's email to
   another company. Uploading a photo does the same job.
2. **New passwords need 12 characters,** not 8, to match the manager form. The
   other three rules stay.
3. **The email and customer ID are shown but locked,** with Adair's number for
   changing the email. Adair should confirm that is how it is done.
4. **The current password is asked for but not checked,** because sign-in isn't
   built. Passwords are never stored.

# Updating a site

The project owner decided on 2026-12-16 to finish the client owner's stories
first. This replaces the 15 Dec answer that site pages are read only. It is
about the new portal and its sample data; the live portal is never changed.

## Wardens

**Checked:** 2026-12-16, live portal, read only · **Decision:** approved by the
project owner on 2026-12-16

One site's warden page was loaded once and its hidden form was read. Create,
Edit and Delete were not pressed. Evidence: `ev_dcf3a077…`. Structure only.

| ID             | Story                          | Status                                       | Notes                                                                                                                                     |
| -------------- | ------------------------------ | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| US-22 (OWN-19) | Add, change or remove a warden | **Validated (form)** · save **Unverifiable** | One form for Create and Edit. Required: position, tenancy, level or unit, name. Optional: email, phone, location, training, training date |

- **Positions (11):** Chief Warden, Deputy Chief Warden, Communications
  Officer, Emergency Response Team, Zone Warden, Area Warden, Floor Warden,
  Warden, Stair Warden, First Aid Officer, Escorts.
- The first three make up the Emergency Management Team and have no tenancy or
  level. Everyone else belongs to a tenancy, and the levels offered are that
  tenancy's.
- **Training:** Basic, Initial, Intermediate, Advanced.
- Delete asks first and says it can't be undone.

**Built (16 Dec 2026)** on sample data, on a site's People tab. The warden
counts and the Warden List report follow the changes. One addition: when
nobody holds one of the three main roles, the list says so and offers to add
one. The sample leaders no longer show a tenancy or level.

## Tenants

**Checked:** 2026-12-16, live portal, read only · **Decision:** approved by the
project owner on 2026-12-16

One site's tenant page was loaded once and its hidden form was read. Create,
Edit and Delete were not pressed. Evidence: `ev_fc8fecf1…`. Structure only.

| ID             | Story                          | Status                                                     | Notes                                                                                            |
| -------------- | ------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| US-19 (OWN-17) | Add, change or remove a tenant | **Validated (form)** · save **Unverifiable**               | One form for Create and Edit, with the floors, the main contact and other contacts               |
| US-20 (OWN-18) | Give a tenant a login          | **Validated (form)** · what a tenant sees **Unverifiable** | Username, password and "Allow Login Access". Both are marked required even when the login is off |

- **Required:** business name; a classification and a level or unit for each
  floor; the main contact's first name, last name and email; username;
  password.
- **Optional:** location for each floor, contact number, and up to 3 other
  contacts with a name, email and number.
- **Classifications:** Warehouse, Retail, Office, Education, Health Care,
  Other.
- **Not known:** what happens to a tenant's wardens when it is deleted.

**Built (16 Dec 2026)** on sample data, on a site's People tab. The tenant
counts and the Tenant List report follow the changes.

1. **Username and password are asked for only when "Can sign in" is on.**
   Passwords are checked and never stored.
2. **Wardens go by their tenant.** They follow a new name, and a level can't be
   taken away while wardens are on it.
3. **Removing a tenant removes its wardens,** and the question says how many.
   Adair should confirm this.
4. **Two tenants on one site can't share a name.**

What a tenant sees after signing in is still open.

# Data from Simpro UAT

The project owner asked on 2026-12-17 for the Simpro half of the portal to come
from Simpro UAT, read only, for testing on one computer. Which parts, and the
rules, are in `docs/superpowers/specs/2026-12-17-simpro-uat-data-design.md`.

- **US-26 (contacts) and US-28, US-30 (uploads)** change Simpro on the current
  portal, so they are shown and disabled.
- **US-25, US-27 and US-29 (seeing contacts and documents)** wait for tools to
  read them, expected in the new year.
