# Editing tenants design

**Status:** approved by the project owner and built, 16 Dec 2026 · **Date:**
2026-12-16 · **Stories:** US-19 (OWN-17), US-20 (OWN-18) (see
`docs/user-stories.md`, "Updating a site")

## Intent

Businesses move in, move out and take more floors. The client owner keeps the
list right, knows who to call in each, and decides who can sign in.

## Goals

- Add, change or remove a tenant from the site's People tab.
- Record every level they are on, a main contact and up to 3 more.
- Turn a tenant's login on or off.
- Never leave a warden without a tenant.

## Non-goals

- What a tenant sees after signing in. Nobody has seen it on the current
  portal.
- Saving to a real system. Changes last until reload.

## Approaches

| Approach                                 | Trade-off                                                     |
| ---------------------------------------- | ------------------------------------------------------------- |
| **A. The same panel as wardens**         | One way to edit every list; the form is longer, so it scrolls |
| B. Its own page, like the manager form   | More room, but a second way to edit things on the same tab    |
| C. Steps: business, contacts, then login | Short screens, but slow for changing one phone number         |

**Chosen (project owner, 16 Dec 2026):** A.

## Rules

- Required: business name; for each level, the level and what it is used as;
  the main contact's first name, last name and email.
- A username and a password of 12 characters or more, only when "Can sign in"
  is on. The username can't be anyone else's. Someone who can already sign in
  keeps their password unless a new one is typed.
- Each level is listed once. Two tenants may share a level.
- A tenant's wardens follow a new name. A level with wardens on it stays until
  they are moved or removed.
- Removing a tenant removes its wardens and its login. It asks first and can't
  be undone.
