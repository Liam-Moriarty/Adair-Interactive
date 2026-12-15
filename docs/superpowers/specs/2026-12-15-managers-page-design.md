# Managers page design

**Status:** draft, waiting for the project owner's approval · **Date:**
2026-12-15 · **Stories:** US-31, US-32, US-33, N-07, N-08 (see
`docs/user-stories.md`, "Managers page")

## Intent

The client owner decides who in their company can sign in to the portal and
what each person may see or change. Today that means paging through cards of 9
that show a count of sites but not which ones, and ticking 43 boxes one by one.
The new page lets the owner find a manager fast, see exactly which sites and
permissions they have, and add, change or remove one without losing their
place.

## Goals

- Find any manager by name, username or email, and see their sites and
  permissions without opening a form.
- Add and edit a manager on one form: details, sites, permissions, login
  access.
- Set permissions quickly: three presets, then adjust.
- Remove a manager safely: access is turned off and they can be restored.

## Non-goals

- Saving to a real system. Everything works on sample data in the browser and
  is lost on reload (owner, 15 Dec).
- The 60-day permanent deletion of removed managers. It needs a database and a
  scheduled job; recorded for later (owner, 15 Dec).
- A manager's own view after signing in, and enforcing the permissions. Only
  the client owner's view is built (owner, 15 Dec).
- Emails to new managers, password resets, sign-in.

## Anti-goals

- The old portal's card grid, its colours or its wording (brief, Rule 0).
- A pop-up form with 43 ticks in it.
- Storing a password anywhere, even in sample data.

## Approaches

| Approach                                                   | Trade-off                                                              |
| ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| **A. List and side panel, add and edit on their own page** | Matches the Sites page; room for the form. One extra page per edit     |
| B. Table, add and edit in a drawer                         | Faster for small edits; 43 ticks cramped; doesn't match the Sites page |
| C. Card grid                                               | The old portal's layout; ruled out by the brief                        |

**Chosen (project owner, 15 Dec 2026):** A, with permission presets and
Restore.

## Pages

| Address               | What it is                                |
| --------------------- | ----------------------------------------- |
| `/managers`           | The list, with the chosen manager's panel |
| `/managers/new`       | Add a manager                             |
| `/managers/{id}/edit` | Edit a manager                            |

"Managers" in the top bar becomes a link; Documents, Reports and Knowledge base
stay greyed out. The list keeps its search, view and chosen manager in the
address (`?q=&view=&manager=`), as the Sites list does.

## The list

```
Managers   48 managers, 3 with login off                   [+ Add manager]
[Search name, username or email]   (All 48) (Login on 45) (Login off 3) (Removed 0)
┌────────────────────────────────────────────┐ ┌──────────────────────────┐
│ Jane Citizen                    12 sites On│ │ Jane Citizen             │
│ jcitizen · jane@example.com                │ │ jcitizen · Login on      │
│────────────────────────────────────────────│ │ email · phone            │
│ ...                                        │ │ Sites (12)               │
│                                            │ │ Permissions (28)         │
│                                            │ │ [Edit] [Remove]          │
└────────────────────────────────────────────┘ └──────────────────────────┘
```

- One flat list sorted by last name, no paging (about 55 people).
- A row: full name, then username and email; the number of sites; login state
  in a word with its mark (On, Off). The whole row opens the panel, as on Sites.
- Views: All (everyone not removed), Login on, Login off, Removed, each with its
  count. A view with no one in it is disabled.
- Search matches first name, last name, full name, username and email, ignoring
  case. It keeps working across views.
- The summary sentence follows the Sites page pattern ("48 managers, 3 with
  login off" or "Showing 5 of 48 managers").

## The panel

- Name, username, login state, email (mail link), contact number (phone link,
  or "No number").
- **Sites (n):** the site names, each linking to its site page, with "Show all"
  after 8.
- **Permissions (n):** the ticked permissions by the same names and order as
  the form, with "Show all" after 8; a summary by area confused the owner
  because it didn't match the form (16 Dec 2026). No ticks at all says "No
  permissions".
- Actions: **Edit** and **Remove**. In the Removed view: the date removed and
  **Restore** instead.
- From 1024px the panel sits beside the list and is hidden until a manager is
  chosen. Below 1024px it replaces the list, with "Back to managers", exactly
  like the Sites panel.

## Remove and Restore

- **Remove** opens a confirmation: "Remove Jane Citizen? Their login is turned
  off and they move to Removed. You can restore them." Buttons: Remove manager,
  Cancel.
- Removing sets the login off, records today's date, and moves them to Removed.
  A status line says "Jane Citizen removed." and the list stays where it was.
- **Restore** brings them back with **login off**. The owner turns it on in
  Edit. A status line says "Jane Citizen restored. Their login is off."

## The form (add and edit)

One page, four sections, one Save. Headings: "Add a manager" or "Edit Jane
Citizen".

1. **Details:** first name\*, last name\*, email\*, contact number, username\*.
   Password\* on add only; on edit, a "Set a new password" field that may stay
   empty. The password is checked (at least 12 characters, per the repo's
   baseline) and then thrown away: it is never kept in the sample data.
2. **Sites to manage\*:** a search box over the customer's sites and a list of
   them with ticks, "Select all shown" and "Clear", and a count ("12 sites
   chosen").
3. **Permissions\*:** three presets, then the current portal's list.
   - Presets: **View only**, **Edit site records**, **Everything**. A preset
     sets the ticks; the owner can change any tick after.
   - The list has the current portal's 43 full names, in its order, in two
     columns. This replaced a grid by area: owners are used to the current
     list (owner, 16 Dec 2026).
4. **Allow Login Access:** a switch straight after the list, on by default for
   a new manager.

**Rules:** required fields; a valid email; a username no other manager has; at
least one site; at least one permission. Errors show under each field and in a
list at the top after Save, and focus moves to the list. Save adds or updates
the manager, returns to the list with them chosen, and says "Jane Citizen
added." or "Changes saved." **Cancel** returns without changes. Leaving with
unsaved changes asks first.

### Presets (my call)

| Preset            | Ticks                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| View only         | Every View, View List and Download tick, except View Manager List                                                                                                                    |
| Edit site records | View only, plus: add, update and delete for tenants, wardens and recent contacts; update facility and equipment; add and update diagram and manual; upload and delete site documents |
| Everything        | All 43                                                                                                                                                                               |

### View follows edit (my call)

Ticking Add, Update, Delete, Upload or Download in an area also ticks that
area's View, and unticking View clears the area's other ticks. Changing what
you can't see makes no sense. The current portal's rule here is unknown.

## Data

- `Manager`: id, first name, last name, username, email, contact number or
  null, site ids, permission keys, login enabled, removed date or null. No
  password.
- `PERMISSIONS`: the 43 keys with their area and label, in order, typed, in the
  data layer.
- Sample managers are built from the names already on the sample sites, so a
  manager's sites match what the Sites page shows. Deterministic, like the
  other sample data. Most get a preset; a few get custom ticks; about 1 in 15
  has login off.
- `getManagers()` in `lib/data/` returns the starting list. A client store
  shared by the three pages holds the changes for the session (lost on reload).

## States

- Loading: a skeleton in the list's shape.
- No managers: "No managers yet" with Add manager.
- No results: "No managers match" with Clear search and Show all.
- Removed view empty: "No removed managers."
- Unknown manager in the address: "Manager not found" with Back to managers.

## Accessibility

- Rows and panel as on the Sites page (stretched link, return focus on close).
- Form: visible labels, errors tied to fields with `aria-describedby`, the
  error list focused after a failed Save, fieldsets with legends for each
  permission area.
- The remove confirmation is a modal dialog that traps focus and returns it to
  Remove.
- Status lines use a polite live region.

## Changes elsewhere

- Top bar: Managers becomes a link and is current on `/managers` only.
- DESIGN.md gains the permission list and the confirmation dialog.

## Open questions (not blocking)

1. Should a new manager choose their own password from an emailed invite,
   instead of the owner setting it? Safer, and what Supabase Auth does. The
   prototype keeps the owner-set password, as on the current portal.
2. The site picker has 222 sites; is "select all" enough, or does the owner
   need to pick by suburb or state? Not needed for the prototype.

## Left to the builder

Component split, the store's shape, exact copy of minor messages, and the
skeleton's shape, within DESIGN.md.
