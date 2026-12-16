# Editing wardens design

**Status:** approved by the project owner and built, 16 Dec 2026 · **Date:**
2026-12-16 · **Stories:** US-22 (OWN-19) (see `docs/user-stories.md`,
"Updating a site")

## Intent

Wardens leave and change floors. The client owner keeps the list right without
calling Adair, and sees at once when a main role is empty.

## Goals

- Add, change or remove a warden from the site's People tab.
- Ask only for what the position needs.
- Keep every warden count and the Warden List report in step.

## Non-goals

- Saving to a real system. Changes last until reload.
- Checking what a site manager may change. Only the owner's view exists.

## Approaches

| Approach                               | Trade-off                                                       |
| -------------------------------------- | --------------------------------------------------------------- |
| **A. A panel beside the list**         | Keeps the list in view; will suit tenants and contacts as well  |
| B. Its own page, like the manager form | Room for long forms, but this one is short and loses your place |
| C. Editing in the table row            | Fastest, but nine fields don't fit, least of all on a phone     |

**Chosen (project owner, 16 Dec 2026):** A.

## Rules

- Position and name are required. Tenancy and level are required too, except
  for the Chief Warden, Deputy Chief Warden and Communications Officer, who
  have neither.
- The levels offered are the chosen tenancy's. One level is chosen for you.
- Training can't be dated in the future. An email must look like one.
- More than one person can hold a role, as on the current portal.
- Removing asks first and can't be undone.
