# My account page design

**Status:** approved by the project owner and built, 16 Dec 2026 · **Date:**
2026-12-16 · **Stories:** US-03, US-04 (see `docs/user-stories.md`, "My
account page")

## Intent

A person checks what Adair holds about them, corrects it, and changes their
password, without hunting through tabs.

## Goals

- Everything about the account visible at once.
- Changing a detail happens where it is shown.
- The top bar shows a new name or photo straight away.

## Non-goals

- Signing in, resetting a forgotten password, or logging out.
- Saving to a real system. Changes last until reload, like the other pages.
- Changing the email or customer ID. The current portal has no field for them.

## Approaches

| Approach                                  | Trade-off                                             |
| ----------------------------------------- | ----------------------------------------------------- |
| **A. One page, each card edits in place** | Nothing hidden; one small form open at a time         |
| B. Tabs, as in the current portal         | Each tab is nearly empty and hides the others         |
| C. Always-open forms                      | No Edit step, but easy to change something by mistake |

**Chosen (project owner, 16 Dec 2026):** A.

## Rules

- First name, last name and username are required. A username can't match a
  manager's.
- A new password has 12 characters, a lowercase letter, an uppercase letter and
  a number, differs from the current one, and is typed twice.
- A photo is JPG, PNG or WebP up to 5 MB. The limit is ours; Adair may set
  another.
