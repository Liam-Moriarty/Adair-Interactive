# Documents page design

**Status:** approved by the project owner and built, 16 Dec 2026 · **Date:**
2026-12-16 · **Stories:** US-29, US-30 (see `docs/user-stories.md`, "Documents
page")

## Intent

The client owner keeps company-wide files here, the ones that don't belong to
one site. They come to find a file, or to add one. Today long names are cut
off and nothing says which file is newest.

## Goals

- See every file's full name, when it was added and how big it is.
- Find a file by name.
- Add one or more files, and be told plainly when one can't be added.

## Non-goals

- Deleting, renaming or folders. The current page has none of them.
- Opening or downloading. There are no real files in the prototype, so the
  Download buttons are disabled with a note, as on a site's Documents tab.
- Sending an upload anywhere. Only its name, size and date are kept, in the
  browser, until reload. The file's content is never read.

## Approaches

| Approach                      | Trade-off                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| **A. One list, newest first** | Same look as a site's Documents tab; full names; works for 3 files or 300                              |
| B. Card grid                  | The current portal's layout; cuts names off; ruled out by the brief                                    |
| C. List grouped by year       | Matches a site's folders, but the real files have no folders; mostly headings when there are few files |

**Chosen (project owner, 16 Dec 2026):** A.

## The page

```
Documents   14 documents
┌ ─ ─ ─ ─ ─ ─ ─  Drag files here, or click to choose  ─ ─ ─ ─ ─ ─ ─ ─ ┐
[Search file name]
Files are not available in the prototype...
┌──────────────────────────────────────────────────────────────────────┐
│ [pdf]  Master services agreement 2026.pdf                 [Download] │
│        PDF · added 02 Dec 2026 · 1.4 MB                              │
│──────────────────────────────────────────────────────────────────────│
│ [img]  Head office assembly area.jpg                      [Download] │
│        Image · added 18 Nov 2026 · 820 KB                            │
└──────────────────────────────────────────────────────────────────────┘
```

- Address `/documents`; "Documents" in the top bar becomes a link. The search
  is kept in the address (`?q=`).
- Newest first. The type is said in a word as well as an icon.
- Search matches any part of the file name, ignoring case.

## Upload

- **One box does both** (project owner, 16 Dec 2026): drop files anywhere on
  the page, or press the box to open the computer's file picker. Both take
  several files at once and go through the same checks. The box changes while
  files are over the page. It replaced a separate Upload documents button.
- Accepts PDF, Word, Excel and images (JPG, PNG), up to 20 MB each (my call;
  the current page's limits are not known, and its picker offers images only).
- Files that pass go to the top of the list with today's date, and a status
  line says "2 documents added.", or the file's name when there is only one.
- Files that don't are listed with the reason: "notes.txt: use a PDF, Word,
  Excel, JPG or PNG file." or "plan.pdf: larger than 20 MB." The others are
  still added.
- Uploading clears the search, so the new files are in view.

## States

- None yet: "No documents yet", pointing to the box above.
- No match: "No documents match" with Clear search.
- Loading: a skeleton in the list's shape.

## Data

`CompanyDocument`: id, name, date added, size. `getCompanyDocuments()` in
`lib/data/` returns about 14 invented files. A client store in the portal
layout holds uploads for the session, as for managers.

## Accessibility

The file picker is a real file input behind the box, which is a button; problems and
the status line are announced; every Download button names its file.

## Left to the builder

Component split, sample file names, icons and the skeleton.
