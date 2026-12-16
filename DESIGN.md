---
version: alpha
name: Adair Interactive
description: 'Client portal for emergency-planning compliance. Ink on white, purple for what you can press, orange for what needs attention.'

colors:
  primary: '#492F91'
  primary-hover: '#3B2578'
  primary-pressed: '#2E1C60'
  on-primary: '#FFFFFF'
  attention: '#F26222'
  attention-ink: '#B03C0B'
  attention-soft: '#FDEEE5'
  ink: '#12203D'
  ink-muted: '#47526A'
  ink-subtle: '#5D677F'
  canvas: '#F8F9FB'
  surface: '#FFFFFF'
  surface-sunken: '#ECEEF3'
  surface-inverse: '#12203D'
  on-inverse: '#FFFFFF'
  on-inverse-muted: '#B8C0D4'
  hairline: '#E1E4EB'
  control-border: '#7D859C'
  positive: '#1B7447'
  positive-soft: '#E4F2EA'
  critical: '#B4233A'
  critical-soft: '#FBE9EC'

typography:
  display:
    fontFamily: 'Titillium Web, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.75rem'
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: '-0.01em'
  headline:
    fontFamily: 'Titillium Web, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.25rem'
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: '0em'
  figure:
    fontFamily: 'Titillium Web, ui-sans-serif, system-ui, sans-serif'
    fontSize: '2rem'
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: '0em'
  nav:
    fontFamily: 'Titillium Web, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: '0em'
  key:
    fontFamily: 'Titillium Web, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: '0.06em'
  title:
    fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: '0em'
  body:
    fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: '0em'
  body-sm:
    fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: '0em'
  label:
    fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 500
    lineHeight: 1.43
    letterSpacing: '0em'

rounded:
  sm: '4px'
  md: '6px'
  lg: '10px'
  full: '9999px'

spacing:
  xs: '4px'
  sm: '8px'
  md: '12px'
  lg: '16px'
  xl: '24px'
  '2xl': '32px'
  '3xl': '48px'
  '4xl': '64px'

components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '40px'
  button-primary-hover:
    backgroundColor: '{colors.primary-hover}'
  button-primary-pressed:
    backgroundColor: '{colors.primary-pressed}'
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '40px'
  button-secondary-hover:
    backgroundColor: '{colors.surface-sunken}'
  button-quiet:
    textColor: '{colors.primary}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '0 12px'
    height: '40px'
  button-quiet-hover:
    backgroundColor: '{colors.surface-sunken}'
  input:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.md}'
    padding: '0 12px'
    height: '40px'
  chip:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.full}'
    padding: '0 12px'
    height: '32px'
  chip-hover:
    backgroundColor: '{colors.surface-sunken}'
  chip-selected:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.on-inverse}'
  badge-complete:
    backgroundColor: '{colors.positive-soft}'
    textColor: '{colors.positive}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    padding: '2px 8px'
  badge-incomplete:
    backgroundColor: '{colors.attention-soft}'
    textColor: '{colors.attention-ink}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    padding: '2px 8px'
  badge-no-data:
    backgroundColor: '{colors.surface-sunken}'
    textColor: '{colors.ink-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    padding: '2px 8px'
  table-header:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-muted}'
    typography: '{typography.key}'
    padding: '0 16px'
    height: '40px'
  table-row:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.body-sm}'
    padding: '12px 16px'
  table-row-hover:
    backgroundColor: '{colors.canvas}'
  nav-item:
    textColor: '{colors.ink-muted}'
    typography: '{typography.body-sm}'
    padding: '0 16px'
    height: '40px'
    rounded: '{rounded.full}'
  nav-item-active:
    textColor: '{colors.ink}'
    backgroundColor: '{colors.surface-sunken}'
  popover:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.body-sm}'
    rounded: '{rounded.lg}'
    padding: '12px'
  tooltip:
    backgroundColor: '{colors.surface-inverse}'
    textColor: '{colors.on-inverse}'
    typography: '{typography.body-sm}'
    rounded: '{rounded.sm}'
    padding: '4px 8px'
---

# Design System: Adair Interactive

## Overview

**Creative North Star: "The evacuation diagram"**

An evacuation diagram works because it is strict. It has one plan, a legend
that explains every mark once, and a handful of colours that each mean one
thing. Adair draws those diagrams for a living. The portal applies the same
discipline to compliance: each building's position is plain, every mark is
explained once and used the same way everywhere, and colour is a signal, never
decoration.

This system replaces the look of the previous portal. It keeps Adair's
colours, typefaces and logo, and nothing of the old layout. The screens are
tools for people in the middle of a job: checking hundreds of buildings,
finding the ones with something missing, and getting proof out for an auditor.
They should be quiet when most things are fine and specific when something is
not.

**Key Characteristics:**

- Ink on white. Structure comes from alignment and hairlines, not from boxes
  and shadows.
- Three brand colours with three jobs: purple for what you can press, orange
  for what needs attention, navy for ink.
- Lists before cards. Many sites are read as rows, not as tiles.
- Every status is a shape, a word and a colour together.
- Two typefaces with fixed roles: Titillium Web for signage, Roboto for
  reading.

## Colors

A white field with navy ink, and two brand colours that are each kept for one
job.

### Primary

- **Adair Purple** (`primary`, #492F91): the colour of things you can press
  that do something: the main button on a screen, text links, the marker under
  the current page in the navigation, and the focus ring. White text on it
  measures 10.0:1.
- **Purple, hover and pressed** (`primary-hover` #3B2578, `primary-pressed`
  #2E1C60): the same purple, darker by one and two steps.

### Attention

- **Adair Orange** (`attention`, #F26222): the colour of what needs the
  client's attention. It is the fill of the "missing" mark, so a check that is
  missing or out of date is the strongest thing in a row. Used only as a
  filled shape, on Surface, Canvas or navy.
- **Orange Ink** (`attention-ink`, #B03C0B): the same hue, dark enough to
  read. Used for words and line icons that carry the attention meaning.
- **Orange Wash** (`attention-soft`, #FDEEE5): the background of an
  "Incomplete" badge and of an inline warning.

### Neutral

- **Navy Ink** (`ink`, #12203D): headings and main text. Also the fill of a
  selected filter chip and of inverse surfaces (`surface-inverse`).
- **Muted Ink** (`ink-muted`, #47526A): secondary text such as addresses,
  column headings and helper text.
- **Subtle Ink** (`ink-subtle`, #5D677F): placeholders and the least
  important text. It still passes for body text on every light surface.
- **Canvas** (`canvas`, #F8F9FB): the page behind the content, and a row on
  hover.
- **Surface** (`surface`, #FFFFFF): content sheets, the sidebar, inputs,
  popovers.
- **Sunken** (`surface-sunken`, #ECEEF3): hover on secondary controls,
  skeletons, the "No data" badge.
- **Hairline** (`hairline`, #E1E4EB): the 1px rules between rows and around
  sheets. Decorative: never the only sign of a control.
- **Control Border** (`control-border`, #7D859C): the 1px outline of inputs,
  secondary buttons and chips. 3.7:1 on white, so the control is visible
  without its label.

### Semantic

- **Positive** (`positive` #1B7447, `positive-soft` #E4F2EA): a check that is
  met, the "Complete" badge, a success message.
- **Critical** (`critical` #B4233A, `critical-soft` #FBE9EC): errors and
  destructive actions only. It is not a compliance state today. A cool
  crimson, so it is never mistaken for Orange Ink.

### Named Rules

**The Three Jobs Rule.** Purple means "you can press this". Orange means "this
needs attention". Navy is ink. A colour never does another colour's job, so
orange is never a button and purple is never a warning.

**The Orange Is Never Text Rule.** Adair Orange measures 3.2:1 on white, which
is enough for a filled shape and not enough for words or thin lines. Words and
line icons use Orange Ink. Adair Orange is not placed on the Orange Wash,
where it measures 2.8:1.

**The Signal Pair Rule.** No state is shown by colour alone. A met check is a
green ring with a tick and the word; a missing check is a filled orange disc
with an exclamation mark and the word.

**The Loudest Mark Rule.** The mark for what is missing is filled; the mark
for what is fine is an outline. On a list of hundreds of sites the eye should
land on the gaps.

**The Flat Colour Rule.** No gradients, no tints of purple, no coloured
shadows. Hover and selected states use the neutral surfaces.

### Contrast

Measured with the WCAG 2.2 formula. Text needs 4.5:1; shapes and control
outlines need 3:1.

| Foreground       | On                                       | Ratio              | Passes for    |
| ---------------- | ---------------------------------------- | ------------------ | ------------- |
| `on-primary`     | `primary` / hover / pressed              | 10.0 / 12.2 / 14.5 | text          |
| `ink`            | `surface` / `canvas`                     | 16.2 / 15.3        | text          |
| `ink-muted`      | `surface` / `canvas`                     | 7.8 / 7.4          | text          |
| `ink-subtle`     | `surface` / `surface-sunken`             | 5.7 / 4.9          | text          |
| `primary`        | `surface` / `canvas`                     | 10.0 / 9.5         | text          |
| `attention-ink`  | `surface` / `attention-soft`             | 6.0 / 5.3          | text          |
| `positive`       | `surface` / `positive-soft`              | 5.8 / 5.0          | text          |
| `critical`       | `surface` / `critical-soft`              | 6.5 / 5.5          | text          |
| `on-inverse`     | `surface-inverse`                        | 16.2               | text          |
| `attention`      | `surface` / `canvas` / `surface-inverse` | 3.21 / 3.05 / 5.04 | filled shapes |
| `ink`            | `attention` (the mark inside the disc)   | 5.0                | shapes        |
| `control-border` | `surface` / `canvas`                     | 3.7 / 3.5          | outlines      |

## Typography

**Signage font:** Titillium Web, with `ui-sans-serif, system-ui, sans-serif`
behind it. Squared and technical; it names places: the page, a section, a
destination in the navigation, a column.

**Reading font:** Roboto, with the same fallbacks. Everything a person reads
or types: site names, addresses, form fields, buttons, messages.

### Hierarchy

- **Display** (Titillium Web 600, 1.75rem, line-height 1.2, tracking
  -0.01em): the page title. One per screen.
- **Headline** (Titillium Web 600, 1.25rem, line-height 1.3): a section
  heading inside a page.
- **Figure** (Titillium Web 600, 2rem, line-height 1.1): a summary number,
  such as how many sites are complete.
- **Nav** (Titillium Web 600, 1rem, line-height 1.25): a destination in the
  navigation.
- **Key** (Titillium Web 600, 0.75rem, line-height 1.33, tracking 0.06em,
  uppercase): column headings and legend entries. The only uppercase text and
  the only text under 0.875rem.
- **Title** (Roboto 500, 1rem, line-height 1.4): the main text of a row (a
  site name), a dialog title.
- **Body** (Roboto 400, 1rem, line-height 1.5): paragraphs and the text
  inside inputs. Lines of prose stay under 70 characters.
- **Body small** (Roboto 400, 0.875rem, line-height 1.43): secondary text in
  rows, helper text, tooltips.
- **Label** (Roboto 500, 0.875rem, line-height 1.43): buttons, chips,
  badges, form labels.

### Named Rules

**The Two Voices Rule.** Titillium Web names places and Roboto says
everything else. Buttons, form fields and data are never set in Titillium
Web.

**The Fixed Scale Rule.** Sizes are fixed rem values. Nothing scales with the
viewport width.

**The Aligned Numbers Rule.** Site IDs, scores and counts in rows use Roboto
with `font-variant-numeric: tabular-nums`, so digits line up down a column.

Weights loaded: Roboto 400 and 500, Titillium Web 600. Emphasis inside body
text uses Roboto 500.

## Layout

The page is a frame around one working sheet.

- **Frame:** a sidebar on Surface at the left, full height, with a hairline on
  its right. Content fills the rest, up to 1440px wide. Below 768px a menu button
  takes its place. A page bar runs across the top of the content. The page behind the content is Canvas.
- **Container:** content is centred with a maximum width of 1440px and equal
  gutters on both sides: 16px below 768px, 24px from 768px, 32px from 1280px.
- **Sheet:** the main content (a list, a form) sits on Surface with a hairline
  border and `rounded.lg` corners. One sheet per page; no cards inside cards.
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64px (`spacing.xs` to
  `spacing.4xl`; Tailwind steps 1, 2, 3, 4, 6, 8, 12, 16). 24px between the
  page title and the first control, 16px between a toolbar and its list, 8px
  between related controls.
- **Density:** a list row is at least 56px high with 12px above and below its
  text. Long site names wrap to a second line; they are not cut off.
- **Breakpoints:** Tailwind's defaults (640, 768, 1024, 1280, 1536px). The
  change at 768px is structural: a table becomes stacked rows.

## Elevation & Depth

Flat. Surfaces are separated by hairlines and by the step from Canvas to
Surface, not by shadows.

**Shadow Vocabulary**

- **Overlay** (`0 8px 24px rgb(18 32 61 / 0.12), 0 1px 2px rgb(18 32 61 /
0.08)`): popovers, menus and dialogs only, with a hairline border as well.
- Nothing else has a shadow. A sticky header or toolbar gets a hairline under
  it when content scrolls beneath.

**The Focus Ring Rule.** Every focusable element shows a 2px solid `primary`
outline with a 2px offset when reached by keyboard. On navy surfaces the ring
is `on-inverse`. The ring is never removed and never replaced by a colour
change alone.

## Shapes

Crisp, with small corners: closer to a sign than to a bubble.

- **Radius scale:** 4px (`rounded.sm`) for badges, checkboxes and tooltips;
  6px (`rounded.md`) for buttons and inputs; 10px (`rounded.lg`) for sheets,
  popovers and dialogs; full (`rounded.full`) for filter chips and status
  marks.
- **Borders:** 1px. Hairline for structure, Control Border for controls.
- **Status marks** are 20px circles: a ring with a tick (met), a filled disc
  with an exclamation mark (missing), a dashed ring (no data). Three shapes
  that stay distinct without colour.
- **Icons:** Lucide, outline, 1.75px stroke, 16px in rows and 20px in
  controls. An icon sits next to a word. Only search, close and menu may stand
  alone, each with an accessible name.
- **The logo** is used as supplied: never recoloured, stretched, outlined or
  placed on a colour other than Surface.

## Components

Every interactive component has these states: default, hover, focus (see the
Focus Ring Rule), pressed, disabled, and loading where it starts something.
Disabled controls use `ink-subtle` text on `surface-sunken` with no outline,
and say why nearby if the reason is not obvious.

### Buttons

One shape for every button: 40px high (44px on touch screens), `rounded.md`,
Label type, 16px side padding.

- **Primary** (`button-primary`): Adair Purple with white text. At most one
  per screen, for the main action. Hover and pressed darken the purple;
  pressed also moves the label down 1px.
- **Secondary** (`button-secondary`): Surface with a Control Border outline
  and Navy Ink text. Hover fills with Sunken. The default for actions that are
  not the main one, such as "Export CSV".
- **Quiet** (`button-quiet`): no fill or outline, purple Label text. For
  low-priority actions such as "Clear filters". Hover fills with Sunken.
- **Loading:** the label stays, a 16px spinner replaces the leading icon, and
  the button cannot be pressed again.

### Inputs and search

Surface fill, Control Border outline, `rounded.md`, 40px high (44px on
touch), Body type at 1rem so phones do not zoom in. A visible label sits above
the field; a placeholder is only an example and uses `ink-subtle`.

- **Focus:** the Focus Ring.
- **Error:** the outline becomes `critical` and a message in `critical`
  appears under the field, with an icon.
- **Search:** a leading search icon, and a clear button that appears once
  there is text.

### Filter chips

A row of toggles for narrowing a list (`chip`): 32px high (the touch target
extends to 44px), `rounded.full`, Control Border outline, Muted Ink Label
text. Selected (`chip-selected`) inverts to a Navy Ink fill with white text
and reports `aria-pressed`. A chip may carry a count.

### Table and rows

The main pattern for many items.

- **Header** (`table-header`): Key type in Muted Ink on Surface, 40px high,
  hairline below. It stays in view while the list scrolls.
- **Row** (`table-row`): Surface, hairline below, at least 56px high. The
  first line is Title type in Navy Ink; secondary facts are Body small in
  Muted Ink. Hover fills the row with Canvas.
- **Link:** the item's name is the link. Navy Ink, underlined on hover and
  focus. The row is not a button.
- **Below 768px** each row stacks: name first, then secondary facts, then
  status.
- No zebra stripes, no vertical rules, no card per row.

### Compliance marks (signature component)

The three checks behind a site's score are always shown in the same order and
with the same marks, wherever they appear. A legend names them once per
screen.

- **Met:** a `positive` ring with a `positive` tick, 1.75px stroke. Quiet on
  purpose.
- **Missing:** a filled `attention` disc with an `ink` exclamation mark. The
  word beside it is Orange Ink in Label weight.
- **No data:** a dashed `ink-subtle` ring.

Each mark has a text equivalent ("Evacuation diagram: met") for screen
readers, and a visible word wherever space allows.

**The key:** what the marks mean sits behind an info icon button at the top
right of the page. From 1280px it is in the empty gutter beside the content;
below that, in the blank corner of the totals. It never takes a row of its own. It opens on hover, and on press for touch and
keyboard. Each mark still has its name read out, so nobody needs the key to
use the list.

### State badges

A small label for a whole site's state: Label type, `rounded.sm`, 2px by 8px
padding, with a 16px line icon before the word. The icon takes the badge's
text colour; the filled orange disc is not used inside a badge.

- **Complete** (`badge-complete`): Positive on its wash, with a ticked ring.
- **Incomplete** (`badge-incomplete`): Orange Ink on Orange Wash, with an
  exclamation mark in a ring.
- **No data** (`badge-no-data`): Muted Ink on Sunken, with a dashed ring.

### Navigation

A white sidebar, so the portal reads as the admin tool it is (owner, 16 Dec
2026; it replaced a top bar).

- **From 1280px:** 256px wide. The full logo with a collapse button beside it,
  then a 40px pill per section: a 20px line icon and the name in Body Small,
  Muted Ink. The current one is Navy Ink in medium weight on a Sunken pill,
  its icon Adair Purple.
- **Adair links:** a second group under a heading that folds it away, for
  Adair's own pages (Brochures, Adair College and so on).
- **Contact card:** at the bottom, a 16px rounded card in Adair Purple: "Need a
  hand?", a white Contact us pill, and the phone number. The one solid purple
  block on the page; don't add another.
- **768px to 1279px, or collapsed:** an 88px rail. The "Ai" mark, then each
  name at 12px under its icon, never an icon alone. Contact us
  replaces the card. The choice to collapse is remembered on that computer.
- **Below 768px:** no sidebar. A menu button in the page bar opens the full
  sidebar from the left, which closes when a page is chosen.
- On short screens the links scroll between the logo and the card.
- A link with nothing behind it yet opens the Coming soon page under its own
  name.
- The first focusable element on every page is a "Skip to content" link.

### Page bar

A 72px bar on Surface with a hairline under it, across the top of every page.
It stays in view from 768px.

- **Left:** the page's name in Headline type, and one line about it in Body
  Small ("222 sites, 169 with a check missing"). A page inside another shows
  the way back instead, and has its heading in the page.
- **Right:** the page's search, the bell, then the person.
- **Bell:** an icon button with the number of new notifications in a Critical
  badge, cleared when the list is opened. Each one says what and when, then
  the site, and opens that site's Training tab.
- **Person:** a pill with their initials on Adair Purple, their name and an
  arrow. It opens a menu with their role, My account and Log out. Below 1024px
  only the initials show.
- Below 768px the search moves under the name, at full width.
- Filters, totals and actions stay in the page, not in the bar.

### Check totals

One toggle button per check, side by side on a sheet: the check's name in
Key type, the number of sites missing it in Figure type with "sites missing
it" in Orange Ink, and a 6px bar whose orange part is the share of sites
with data that miss it. Pressed, it inverts to the inverse surface. A total
of zero reads "No sites missing it" and cannot be pressed. Stacked below
768px.

### Site panel

A sheet beside the list (360px, 416px from 1536px), shown only once a site
is chosen, with a Close button (✕) at its top right. It stays in view while
the list scrolls: the site ID in Key type, the name as a Headline, the
address, the state badge with "2 of 3 checks met", one line per check, the
managers, and the primary button. Below 1024px it replaces the list, with a
"Back to sites" link.

### Selected row

Canvas fill and a 2px purple marker on the left edge
(`selected-marker`), with `aria-current` on its link.

### Site head

The same on every tab of a site: "Back to Sites", the site ID in Key type,
the name as the Display title, the address in Muted Ink, the state badge with
"x of 3 checks met", and a secondary "Annual compliance report" button at the
right (full width under the head below 768px).

### Site tab row

A `nav` of links under the site head, Nav type, Muted Ink; the current tab is
Navy Ink with the 2px purple marker under it. Below 768px
it scrolls sideways without a scrollbar.

### Check lines

One line per check on a sheet: the status mark, the check's name in Title
type, and its date in words at the right ("Valid until 05 Sep 2029", "Last
done 24 Nov 2025 · next due 24 May 2026"). A missing check's words are Orange
Ink in Label weight. Below 768px the words go under the name.

### Manager rows and login badge

A manager row is the Selected row pattern: full name in Title type, then
username and email in Body Small, and at the right the number of sites and a
login badge. The badge is a word on a soft fill, never colour alone: "Login
on" in Green on Green Soft, "Login off" in Ink Muted on Muted. A removed
manager shows "Removed" in Ink Muted instead.

### Edit panel

For adding to or changing a list on a site, such as its wardens. A panel from
the right, 28rem wide, over a dimmed but readable page; it fills the screen on
phones. The title says what is being done ("Edit Jane Citizen"), the fields
scroll, and Save and Cancel stay at the bottom. A field shows only when it
applies. Closing with unsaved changes asks first. After a save, focus goes to
the line in Green that says what changed; after Cancel, back to the button.

Rows end in a ⋮ button under "Actions", with Edit, and Remove in Critical.
Remove asks first.

**Repeated parts of a form**, such as a tenant's levels: each is a group
between hairlines, with "Remove level 2" in Critical under it and "Add another
level" in Purple after the last. The cursor goes into the part just added.

**A problem that belongs to no one field** sits under its group's heading in
Critical, and takes focus after a failed save.

**Missing role:** an orange mark, "No Communications Officer." in Orange Ink,
and Add one.

### Permission list

The current portal's list, kept because the owners know it: its 43 full names
in its order ("View Site Tenants", "Add Site Tenant"), as labelled checkboxes
in two columns read across, with the "Allow Login Access" switch straight
after. Names keep the current portal's title case. Above the list, three
outline preset buttons after "Start from". Below 768px it is one column, and
every tick is 44px tall.

### File rows

One row per file on a hairline-divided sheet, newest first: a 20px line icon
for the type in Ink Muted, the full file name in Title type (it wraps, it is
never cut off), then the type in a word, the date added and the size in Body
Small. Download sits at the right, and under the name below 768px.

### File drop area

The page's one upload control: a 2px dashed box across the page, and a button,
so it can be dropped on, clicked or used by keyboard. An upload icon in Purple,
"Drag files here, or click to choose" in Label weight, then the accepted types
and size. On hover the border turns Purple on Muted. The whole window takes a
drop, not just the box. While files are over the page it says "Let go to add
the files" and stays in view when the list is scrolled. Below 768px it says
"Choose files to upload", since touch screens can't drag files in.

### Upload result

A line in Green says what was added ("2 documents added."). Files that could
not be added are listed below it in a Critical Soft box, each with its name and
what to do instead.

### Reports

- **List:** one row per report: the title, what it holds in Body Small, then
  the number of sites and the date at the right. Never the sites' names. A ⋮
  button ends the row, with Print or save as PDF, Download CSV and Delete (in
  Critical). Below 768px it sits at the top right of the row.
- **Report sheet:** the title, a line of facts and the logo over a hairline,
  then a section per type. Where a site has several rows, its name heads them
  on a Canvas band. A status is its mark and its word.
- **On paper:** only the sheet prints, on white, without its frame. Table
  headings repeat on each page and a row is never split.

### My account

- Three cards in a 48rem column: the photo with the person's name and role,
  their details, and their password.
- **Details** are label and value rows, the customer ID first (owner, 16 Dec
  2026). Edit swaps them for the form in the
  same card, with Save and Cancel; what can't be changed stays as rows. Focus
  goes into the first field, and back to the button after.
- **Short forms** like these have no error list at the top: a failed Save moves
  to the first field that needs fixing, with its error under it.
- **Password rules** sit under the new password: a circle turns into a Green
  tick as each one is met.
- **Photo or initials** in a circle: 80px here, 32px in the page bar.

### Test data and read only

Only with Simpro UAT data:

- **Banner:** a line on Attention Soft above the page bar, with an info icon:
  where the data is from, its date, and that it is read only. It prints.
- **Sample mark:** "Sample" in Orange Ink on Attention Soft, beside the title
  of anything made up.
- **Read-only button:** Muted with Subtle Ink, and "Read only: this comes from
  Simpro" beside it. It can be reached by keyboard, and does nothing.

### Knowledge base

- **Topic card:** a 44px Primary circle with the topic's icon, its name in
  Headline and a line about it, then its questions as 48px rows with a chevron.
  Every question shows; nothing is hidden behind "read more".
- **Article:** one column of at most 42rem on a Surface card. The question, the
  short answer at 18px, then the detail. The rest of the topic sits beside it
  from 1024px, and below it on smaller screens.
- **Steps** are numbered in Primary circles, only where order matters.
  **Facts** put the figure large in Primary over its label. **Notes** sit on
  Attention Soft with an info icon; one to an article.
- **Drawings** use the page's own tokens on Canvas, and say in words what they
  show.
- **Search results:** the title, then the sentence with the match on Attention
  Soft.

### Confirmation dialog

For a change that takes something away (removing a manager). A modal on a
dimmed page: a question as the title ("Remove Jane Citizen?"), one sentence
saying what happens and how to undo it, then Cancel (outline) and the action
in Critical with white text, named for what it does ("Remove manager").
Focus stays inside and returns to the button that opened it.

### Form error list

After a failed Save, a Critical Soft box at the top titled "Fix these before
saving", listing each problem as a link to its field, and focus moves to it.
Each field also shows its error under it in Critical, tied to the field.

### Popovers and tooltips

- **Popover** (`popover`): Surface, hairline border, `rounded.lg`, the
  Overlay shadow, 12px padding. For longer detail such as a site's full list
  of managers. It opens on press, closes on Escape, and is never clipped by
  the list it sits in.
- **Tooltip** (`tooltip`): navy with white Body small text. For the name of
  an icon-only control. Never the only place a fact appears.

### Messages

Inline, in the place the problem is. A 16px icon, a sentence saying what
happened, and one action.

- **Error:** `critical` icon and text on `critical-soft`.
- **Warning:** Orange Ink on Orange Wash.
- **Success:** Positive on its wash.

### Loading and empty states

- **Loading:** skeleton rows in Sunken with the real row's shape and height.
  No spinner in the middle of the page.
- **No results:** one sentence saying what was searched for and how many
  items exist, with a "Clear" action.
- **Empty:** one sentence saying what will appear here and who can add it.
- **Error:** a Message with a "Try again" action. The rest of the page stays
  usable.

## Do's and Don'ts

### Do:

- **Do** keep each colour to its job: `primary` for actions, `attention` for
  what needs attention, `ink` for text.
- **Do** pair every status with a shape and a word, and explain the marks in
  a legend.
- **Do** show many items as rows on one sheet, with hairlines between them.
- **Do** use the fixed sizes: controls 40px (44px on touch), rows at least
  56px, radius 4, 6 or 10px.
- **Do** set site IDs, scores and counts with tabular numbers.
- **Do** show a 2px `primary` focus ring on everything reachable by keyboard.
- **Do** write in sentence case and plain Australian English.

### Don't:

- **Don't** bring back the previous portal's look: the navy side menu with
  the large "Ai" mark, solid colour-filled site cards, brown photo overlays,
  text set in capitals, or orange buttons with white text.
- **Don't** colour a whole row, card or page by status.
- **Don't** use Adair Orange for text or thin lines, or place it on the
  Orange Wash.
- **Don't** use gradients, purple tints, glows or decorative shadows.
- **Don't** use emoji, stock photographs or illustrations as decoration.
- **Don't** put a grid of interchangeable cards where a list would do.
- **Don't** nest a bordered box inside another bordered box.
- **Don't** animate content in as the page scrolls.

## Responsive Behavior

### Breakpoints

| Width           | What changes                                                                         |
| --------------- | ------------------------------------------------------------------------------------ |
| Below 768px     | Gutters 16px, the menu button and search in the page bar, tables become stacked rows |
| 768px to 1023px | Gutters 24px, tables return, the sidebar shows as a rail                             |
| From 1024px     | Panels sit beside their lists                                                        |
| From 1280px     | The sidebar is full width, gutters 32px, content up to 1440px wide                   |

### Touch targets

Controls are 44px high on touch screens. Anything pressable is at least 24px
by 24px with 8px between neighbours. A chip is 32px high and its target
extends to 44px.

### Collapsing strategy

Content is never hidden on small screens; it is restacked. Secondary facts
move under the name, toolbars wrap onto a second line, and filter chips scroll
sideways inside their own row.

## Motion

Motion shows a change of state and nothing else.

- Colour changes on hover and press take 150ms with an ease-out curve.
  Popovers and menus fade and move 4px over 200ms.
- The sidebar slides between its two widths over 250ms when it is collapsed or
  expanded, and its new content fades in. The page beside it moves with it.
- Nothing plays when a page loads, and nothing moves because the page
  scrolled.
- With `prefers-reduced-motion: reduce`, transitions are instant.

## Voice and wording

- Plain Australian English in sentence case. No exclamation marks, no
  marketing adjectives.
- Say what is true and specific: "2 of 3 checks met" and "Training is
  missing", not "Incomplete!".
- The three checks always have the same names: evacuation diagram, emergency
  manual, training.
- A site's state is one of three words: Complete, Incomplete, No data.
- Buttons are a verb and its object: "Export CSV", "Clear filters".
- An error says what happened and what to do next: "We couldn't load your
  sites. Try again." It never blames the person and never shows a code alone.
- Dates read "14 Dec 2026". Counts are numerals.
- The product is "Adair Interactive". The standard is "AS 3745-2010".

## Assets

| Asset         | File                                       | Use                                                     |
| ------------- | ------------------------------------------ | ------------------------------------------------------- |
| Full logo     | `adair-interactive-logo.png` (976 × 301)   | Full sidebar, phone menu, sign-in page. On Surface only |
| "Ai" mark     | `ai-mark.png` (250 × 301)                  | Sidebar rail. The basis for a favicon                   |
| Company logo  | `adair-evacuation-consultants.png` (white) | Footer, on navy only                                    |
| Tagline       | "Prepare People For Emergencies"           | Footer and sign-in page                                 |
| Support phone | 1300 213 000                               | Help menu and footer                                    |

The files are web copies kept with the project's branding notes. No
photographs are used on working screens.

## Building with these tokens

The app uses shadcn/ui on Tailwind CSS 4. Token values live once, in
`apps/web/src/app/globals.css`: in `:root`, then mapped in `@theme inline`.
Components use the utilities (`bg-primary`, `text-muted-foreground`) and never
a raw colour value.

| shadcn variable                      | Token                    |
| ------------------------------------ | ------------------------ |
| `--background`                       | `canvas`                 |
| `--foreground`                       | `ink`                    |
| `--surface`, `--card`, `--popover`   | `surface`                |
| `--primary` / `--primary-foreground` | `primary` / `on-primary` |
| `--secondary`, `--muted`, `--accent` | `surface-sunken`         |
| `--muted-foreground`                 | `ink-muted`              |
| `--destructive`                      | `critical`               |
| `--border`                           | `hairline`               |
| `--input`                            | `control-border`         |
| `--ring`                             | `primary`                |

Tokens with no shadcn name get their own variables: `--attention`,
`--attention-ink`, `--attention-soft`, `--positive`, `--positive-soft`,
`--critical-soft`, `--ink-subtle`, `--inverse`. Fonts map to `--font-sans`
(Roboto) and `--font-display` (Titillium Web). The radius scale is set as
explicit values, not derived from one `--radius`.

## Sources

| Decision                                                                  | Comes from                                                              |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Purple #492F91 and orange #F26222                                         | Branding notes, "Colours": read from the logo file                      |
| Navy #12203D                                                              | Branding notes, "Colours": the current portal's menu colour             |
| Roboto and Titillium Web; Strait dropped                                  | Branding notes, "Typography" and "Current UI patterns" (use one or two) |
| Colour as an accent, words and icons with every status, no photo overlays | Branding notes, "Current UI patterns"                                   |
| Logo files, tagline, phone number                                         | Branding notes, "Logos and assets" and "Static content"                 |
| Keep the assets, colours and typography; do not copy the layout           | Branding notes, redesign rule of 9 Dec 2026                             |
| The job of each colour; every tint, neutral, green and red                | Proposed in this file                                                   |
| The type scale, spacing, radius, components, motion and wording rules     | Proposed in this file                                                   |

## Known Gaps

- **No brand guide or vector logo.** Only web PNG copies exist, and the logo's
  typeface is unknown. The logo rules above are practical, not official.
- **No favicon** exists yet.
- **No urgency colours.** The old portal's status codes are unexplained, so
  this system has no "due soon" or "overdue" state. `critical` is reserved.
- **Light mode only.** A dark theme is not defined.
- **No approved photographs.** Two of the old tile photos may be stock images
  with unknown licences, and the anniversary badge is dated 1989 to 2019.
- **Charts, print and email styles** are not defined.
- **The design sidecar** (`.impeccable/design.json`) is not written yet. It is
  generated from the code once the first screen exists.
