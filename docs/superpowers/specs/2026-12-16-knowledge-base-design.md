# Knowledge base design

**Status:** built, waiting for the project owner's review · **Date:**
2026-12-16 · **Stories:** US-37 (see `docs/user-stories.md`, "Knowledge base
page")

## Intent

A warden or manager has one question, often a quick one: how high does the
diagram go, what do I do when the alert tone sounds. They should find it
without reading anything else, and get the answer in the first line.

## Goals

- Every question visible at once, grouped by what it is about.
- The answer first, then the detail.
- Easy to read: plain words, short lines, steps where order matters, and a
  drawing where a picture says it faster.
- Each answer has its own address, so it can be sent to a warden.

## Non-goals

- Editing articles in the portal.
- Using it as instructions during an emergency. The site's own emergency plan
  comes first.

## Approaches

| Approach                                               | Trade-off                                                       |
| ------------------------------------------------------ | --------------------------------------------------------------- |
| **A. Topics on one page, then a page for each answer** | Every question is seen at once; one more press to read          |
| B. One long page with sections that open               | No page change, but long answers push the other questions away  |
| C. A list beside the article                           | Good for long manuals; too much for 17 short answers on a phone |

**Chosen:** A.

## Pages

- **`/knowledge-base`:** four topics (Your emergency teams, Warden roles, When
  the alarm sounds, Evacuation diagrams), each with its questions. Searching
  swaps them for results: the title, and the sentence with the word marked.
  Titles that match come first. The search stays in the address.
- **`/knowledge-base/{slug}`:** the question, the short answer in larger text,
  then the detail, with the rest of the topic beside it (below it on a phone).
  An unknown address says so and links back.

## Content

The 17 articles keep the facts of the current portal, reworded. Adair should
check the wording before clients see it. Three places needed interpreting:

- The smallest picture area on a diagram is written in mm; read as mm².
- The A3 size is mistyped; the standard size, 297 × 420 mm, is used.
- "North direction of door openings" is read as two items: north, and the
  direction doors open.
