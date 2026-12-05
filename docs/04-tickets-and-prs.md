# 04 · Tickets and pull requests

[← Back to README](../README.md)

## Frontend tickets I was assigned (Jira)

| # | Ticket | From | Outcome |
|---|---|---|---|
| 1 | Separate Overview and Milestones for advisors; fewer clicks to reach a weekly update | C3 | Designed in Figma → approved → **built (main PR)** |
| 2 | Year filter in the advisor's project list | C1 | Built as a left filter panel, matching the admin Reports page (main PR) |
| 3 | Owner grading form labelled "Advisor Feedback" | N10 | Already fixed on `dev`; I verified it and closed the ticket |
| 4 | Admin Projects default year | N11 | Already fixed on `dev`; verified |
| 5 | Refresh the card right after Accept | N12 | Already fixed on `dev`; verified |
| 6 | Login page reload clears the username | N14 | Fixed by a teammate; verified |
| 7 | Students choose a project from Manage My Project | N17 | Fixed on `dev`; verified |
| 8 | Clearer "Student · No team" label, plus an admin filter | A3 | Label fixed on `dev`; filter still open |
| 9 | Project status table on the advisor dashboard | C2 | Two layouts designed → option A chosen → **built (main PR)** |
| N2 | Grading completeness for admin, advisor and owner | C2 | Designed → approved → **built (main PR)** |

## My pull requests (into `dev`)

| PR | What | Size / result |
|---|---|---|
| #32 | **Admin project cards:** title on its own line, badges in one row, equal-height cards, one button set | Merged |
| #33 | **Student Teams page:** clear order (team → members → password → your project → proposals → danger zone), copy-password button, fixed "Unknown" proposal status | Merged |
| #34 | **Admin dashboard:** button text overflow, delete button moved bottom-right so the text uses the full width | Merged |
| #40 | **Advisor redesign + grading completeness** (tickets 1, 2, 9, N2, plus U1, U3, U9, U11) | 19 files, +2,859 / −566 · in review |

## Rules I followed for every PR

1. Branch from the latest `dev`, one scope per branch, never commit straight to `dev`.
2. `pnpm tsc --noEmit` and `pnpm lint` pass. Prettier runs (CRLF line endings kept).
3. Test every affected role with seed accounts, at 375 px and 1400 px.
4. No unrelated files, no `.env`, no temporary images.
5. The PR description has a summary, test steps per role, known leftovers, and before/after screenshots.
6. A teammate reviews, and merge happens only after approval.
