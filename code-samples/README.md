# Code samples

Code I wrote for the CEDT Capstone platform, shared **with the course instructor's permission**.
The full platform repository is private and belongs to the university.

> These files are **excerpts, not a runnable project**. They import the platform's own modules (`@/components/ui/...`, `@/utils/api/...`, its API types), and those modules are not included here.

## Files I created (PR #40)

| File | What it does |
|---|---|
| [`useGradingStatus.ts`](src/components/grading-status/useGradingStatus.ts) | Loads grades for every project with `useQueries` and turns them into a project × period grid of `graded / missing / no-advisor / off` cells. Also has helpers: `countMissing`, `firstMissingPeriod`, `gradePeriodHref` |
| [`GradingStatusMatrix.tsx`](src/components/grading-status/GradingStatusMatrix.tsx) | The grading table, used in two modes: **viewer** (advisor / owner, left filters, "Grade Period N" button) and **admin** (top filters, search, CSV export, detail dialog) |
| [`AdminGradingCompleteness.tsx`](src/components/grading-status/AdminGradingCompleteness.tsx) | Admin › Grading › Completeness tab: year and semester state, connected to the page's top-right search |
| [`ProjectWaitingForYou.tsx`](src/components/projects/ProjectWaitingForYou.tsx) | The advisor's "Waiting for you" overview: inline comment send, Approve / Request changes with Undo, grading card |
| [`MilestoneProgressCards.tsx`](src/components/projects/MilestoneProgressCards.tsx) | One-row milestone cards with colour bands by progress |
| [`deleteMilestoneFeedback.ts`](src/utils/api/functions/mutate/milestones/deleteMilestoneFeedback.ts) | API call used by Undo |

## Full diffs of my pull requests

Each patch shows exactly which lines I changed, including changes to existing files.

| Patch | PR |
|---|---|
| [`pr-32-admin-project-cards.patch`](patches/pr-32-admin-project-cards.patch) | #32 · Admin project cards: badge row, progress on every card, equal heights |
| [`pr-33-student-teams-page.patch`](patches/pr-33-student-teams-page.patch) | #33 · Student Teams page redesign |
| [`pr-34-admin-card-buttons.patch`](patches/pr-34-admin-card-buttons.patch) | #34 · Admin card button text overflow, delete button placement |
| [`pr-40-advisor-grading-redesign.patch`](patches/pr-40-advisor-grading-redesign.patch) | #40 · Advisor redesign + grading completeness (19 files) |

Explanations of the main decisions: [Technical deep dive](../case-studies/01-advisor-grading-redesign/technical-deep-dive.md).
