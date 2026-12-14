# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: the client owner.** A portfolio or compliance manager at a client
  company's head office who oversees every one of the company's sites, at a
  desk on a large screen. Phones must still work. Confirmed by the project
  owner on 14 Dec 2026.
- **Their job:** see which buildings meet the emergency-planning rules and
  which do not, find what is missing, and get proof out when an auditor,
  insurer or council asks.
- **Client sizes run from one site to a few hundred.** Confirmed on 14 Dec 2026. The one client login studied has 222 sites.
- **Later, not built yet:** site managers (client staff who look after some of
  the sites), tenants (businesses inside a building) and Adair staff (who load
  the diagrams, manuals and training results). What a site manager or a tenant
  sees after signing in has not been observed.

## Product Purpose

Adair Interactive is the client portal of Adair Evacuation Consultants. It
shows a client, building by building, whether each site meets the
emergency-planning standard AS 3745-2010, and holds the documents that prove
it.

A site is complete when three checks are met: a current evacuation diagram, a
current emergency manual, and training done on time.

It exists because clients ask for a portal, and Adair could lose them without
one. It succeeds when:

- a client sees a gap before an audit or an emergency does;
- the papers are ready to take out at any time;
- Adair gets fewer calls and emails asking for documents, and due dates lead
  to repeat bookings.

This is a new build. It replaces the current portal and keeps its
capabilities.

## Positioning

The portal reports on work Adair itself delivers: the diagrams, the manuals
and the training. The record comes from Adair's own job system, not from a
checklist the client fills in. (Inferred from the project notes; to confirm
with the project owner.)

## Operating Context

- Used at a desk, to review a portfolio of sites and to answer a request for
  proof. How often clients sign in is not known.
- The path a client follows: spot a site with a gap, open it to see which
  check and its dates, arrange the missing work with Adair, then download the
  diagram, the manual or the compliance report.
- The site list leaves the portal as a CSV file for the client's own
  reporting.
- Site records and training jobs come from Simpro, the company's job system.

## Capabilities and Constraints

- **Stage: prototype.** User interface only, with invented mock data in a
  typed data layer. No database, no backend, no real client data. The app
  never calls the current portal.
- **Simpro is strictly read only.** No create, update or delete, ever.
- **Only validated stories are built.** Each story is checked against the
  current portal first; the record is `docs/user-stories.md`.
- **First screen: the Sites page**, client owner's view. It lists every site
  with its ID, name, address, the three checks, its state and its managers;
  searches by name and site ID; filters by compliance; exports what is on
  screen as CSV; and opens a site.
- **Fixed terms:** the three checks are "evacuation diagram", "emergency
  manual" and "training". A site's state is "Complete", "Incomplete" or "No
  data".
- **Adair's services only.** The sister company's services are out of scope.

Not decided yet:

- What the current portal's status codes mean (they may be urgency levels).
  They are left out until explained.
- Why some sites have no compliance data.
- Whether clients can change anything in the new portal, or only read.
- What cost information a client sees.
- The written brief for the whole portal is still to come.

## Brand Commitments

- **Names:** the product is "Adair Interactive"; the company is "Adair
  Evacuation Consultants". The tagline is "Prepare People For Emergencies".
- **Identity:** Adair's purple, orange and navy, the typefaces Roboto and
  Titillium Web, and the logo as supplied. `DESIGN.md` holds the visual
  system.
- **Redesign rule:** keep the assets, colours and typography; do not copy the
  previous portal's layout. Modern, minimal and easy to use.
- **Voice:** plain Australian English in sentence case.
- **Support:** 1300 213 000.

## Evidence on Hand

- `docs/user-stories.md`: the Sites page stories, checked against the current
  portal, with the decisions approved on 14 Dec 2026.
- `DESIGN.md`: the approved design system.
- Logo files (web PNG copies) kept with the project's branding notes. They are
  not in this repository yet.
- Real proportions from one client login, as counts only: 222 sites, of which
  46 are complete, 169 incomplete and 7 have no data; up to 15 managers per
  site; site names of about 55 characters, up to 106.

Not on hand, and not to be invented: a brand guide, a vector logo, a favicon,
approved photographs, testimonials, prices, client names. All sample data in
the prototype is invented.

## Product Principles

1. **Show the gap, not only the grade.** Say which check is missing, not just
   a score.
2. **Name every state in plain words.** No state is carried by a code or a
   colour alone.
3. **Whatever is on screen can be taken out.** An export holds what the person
   is looking at.
4. **One building or hundreds.** Every screen has to read well at both ends.
5. **Never change the source.** The portal reads the job system and does not
   write to it.

## Accessibility & Inclusion

WCAG 2.2 AA on every screen: text contrast, full keyboard use with a visible
focus ring, labels on every control, and no state shown by colour alone.
