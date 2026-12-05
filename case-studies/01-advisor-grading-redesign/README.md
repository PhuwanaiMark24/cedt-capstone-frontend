# Advisor & Grading Dashboard Redesign: Frontend Case Study

> I joined a live university platform as a frontend developer. I turned TA and professor feedback into a plan, redesigned the two most-complained-about flows, and shipped them.
> The workflow: **Figma first, code second, then compare the two, then peer review.**

← [All CEDT Capstone work](../../README.md) · 🇹🇭 [อ่านภาษาไทย](README.th.md)

![Before and after](images/hero-before-after.png)

## TL;DR

- **Context:** I joined a university capstone platform already used by TAs, professors, companies and students.
- **Problem:**
  - Advisors needed **5 screens** to comment on a weekly update.
  - Nobody could see **who forgot to grade**.
- **What I did:**
  - Turned 11 feedback items and 17 bugs I found into a plan.
  - Designed the fix in Figma and got the professor's approval.
  - Built it in Next.js / TypeScript, compared it with Figma, and shipped it through peer-reviewed PRs.
- **Result:**
  - Commenting: **5 → 3 steps**.
  - **One table** shows every missing grade.
  - **One click** opens the right grading form.
- **Read more:** [**Code I wrote**](../../code-samples/) · [Technical deep dive](technical-deep-dive.md) · [Feedback log](../../docs/01-feedback-log.md) · [Bug log](../../docs/02-bug-log.md) · [UI audit](../../docs/03-ui-audit.md) · [Tickets & PRs](../../docs/04-tickets-and-prs.md)

| | |
|---|---|
| **Role** | Frontend developer (student team) |
| **Period** | Nov – Dec 2026 |
| **Stack** | Next.js 15 · TypeScript · Tailwind CSS · shadcn/ui · TanStack Query · NextAuth · Prisma |
| **Tools** | Figma · GitHub (PR + review) · Jira · Playwright (UI capture) · Claude (AI pair-programmer) |
| **Scope** | 11 feedback items · 17 bugs found · 15 UI issues audited · 10 tickets · 4 PRs |
| **Main PR** | 19 files changed, +2,859 / −566 lines, into `dev`, in peer review |

> **Note:** The production repository belongs to the university and is private.
> This repo contains my write-up, my Figma designs, screenshots taken on **localhost with seed/test data**, and [**the code I wrote**](../../code-samples/), shared with the course instructor's permission.
> No real user data is included.

---

## 1. The product

CEDT Capstone is the platform a university uses to run its year-long capstone projects. Four roles use it:

| Role | What they do |
|---|---|
| **Admin (TA)** | Sets up the semester and grading periods, creates projects, assigns advisors |
| **Student team** | Picks a project, plans milestones, posts weekly updates |
| **Advisor (professor)** | Comments on updates, approves milestones, grades every two weeks |
| **Project Owner (company)** | Gives business feedback and also grades every two weeks |

![Semester flow across the four roles](images/diagrams/semester-flow.png)

## 2. My role and responsibilities

I joined a **live production system halfway through the academic year**. The code came from previous developers, and real TAs, professors, companies and students were already using it. I worked in a student team; my part was the **frontend**.

What I was responsible for:

| Area | Responsibility |
|---|---|
| **Turn feedback into work** | Make the TA and professor feedback, the onboarding session and Jira tickets into one prioritised list |
| **Verify before building** | Check every reported bug on production and on `dev`, so I fix only what is still broken and never redo a teammate's work |
| **UX redesign** | Redesign the advisor flow and the grading follow-up, which were the two biggest complaints |
| **Design approval** | Present each design in Figma and get the professor's approval *before* writing code |
| **Implementation** | Build the approved designs in Next.js / TypeScript, plus the small backend changes they need |
| **Quality** | Type check, lint, test every role, mobile (375 px) and desktop (1400 px), then compare against Figma |
| **Collaboration** | Small PRs into `dev`, reviewed by a teammate; ask the original author before changing behaviour they built on purpose |

### What was mine and what was the team's

| Mine | Team / others |
|---|---|
| Feedback log, bug log (found the 17 bugs by testing), UI audit | Backend fixes for most of the bugs (timezone, permissions, CSV, consensus) |
| All Figma designs and the presentation for approval | Approval and the open-question answers (professor / TA) |
| Frontend of PRs #32, #33, #34, #40, plus the small backend changes inside #40 | Code review on each PR; the original platform code |
| Verifying the 5 tickets already fixed on `dev`, then closing them | Fixing those 5 tickets |

I used Claude as an AI pair-programmer for drafting code and checking edge cases. Design decisions, scope, testing and review responses were mine. The [technical deep dive](technical-deep-dive.md) explains the key code decisions in my own words.

## 3. Goals I set

Before designing anything I wrote down what "done" means, so I could check the result later:

| # | Goal | How I measure it |
|---|---|---|
| G1 | An advisor can comment on a weekly update in **3 steps or fewer** (was 5) | Count the clicks from My Projects to a sent comment |
| G2 | Anyone can see **who hasn't graded which period** on **one screen** | Admin, advisor and owner each get a single table with "Missing" cells |
| G3 | One click goes from "Missing" to the **right grading form** | The link opens that exact period, already expanded |
| G4 | **No horizontal scroll** on the pages I touch, at 375 px | `scrollWidth === clientWidth` |
| G5 | **Every UI change is approved in Figma first** | A Figma frame exists for every screen in the PR |
| G6 | The built screen **matches the approved design** | A side-by-side Figma vs code check before each PR |
| G7 | **Small, reviewable PRs** that pass `tsc` and `lint` | One scope per branch, a teammate review, no unrelated files |
| G8 | **No duplicate work** with teammates | Every bug checked against the latest `dev` first |

## 4. What I received

| Input | What it contained | What I produced from it |
|---|---|---|
| **Feedback meeting** with the TA and a professor (23 min) | 11 requests and problems (A1–E1): role editing, owner crashes, year filter, "who forgot to grade", "the UI is hard" | [Feedback log](../../docs/01-feedback-log.md): each item checked on production, with its status |
| **Onboarding** by the previous developers (51 min) | Data model, role flows, rules that must not break, known problems | A system summary and a sequence diagram per role (above) |
| **My own end-to-end test** on production | One full semester cycle on a throw-away project, every role | [Bug log](../../docs/02-bug-log.md): **17 new bugs (N1–N17)**, each checked against `dev` |
| **Jira tickets** | 9 frontend tickets + grading completeness | [Tickets and PRs](../../docs/04-tickets-and-prs.md): 5 already fixed (verified and closed), 4 designed and built |
| **UI audit** I ran myself | All 4 roles × all pages × 2 screen sizes | [UI audit](../../docs/03-ui-audit.md): **15 layout issues (U1–U15)** with fix specs |

**Timeline**

| When | Step |
|---|---|
| Week 1 | Read the feedback and onboarding recordings. Summarise the system and rules. Draw role diagrams. |
| Week 1 | Walk the full flow on production; log 17 bugs. Compare with `dev`; close the 5 tickets that were already fixed. |
| Week 2 | Figma: advisor redesign (tickets 1 + 9) and grading completeness (N2), with before / after frames and a presentation deck |
| Week 2 | PR #32 (admin project cards) and #33 (student Teams page) merged |
| Week 2 | UI audit at 375 px / 1400 px → 15 issues listed, *not fixed yet* |
| Week 3 | Professor approves the designs → PR #34 (admin buttons) merged → main PR #40 (redesign + grading + 4 audit fixes) opened for review |

## 5. The problem I focused on

Out of everything above, two complaints came from almost every professor and the TA, so they became the main project:

1. **"It takes too many clicks to comment."** An advisor needed **5 screens** to leave one comment on a weekly update. The Overview and Milestones tabs also showed the same content twice.
2. **"Nobody knows who forgot to grade."** Admins had no way to see which project was missing a grade, for which period, or from which side (advisor or owner).

![Before: 5 steps to comment](images/figma/00-problem-5-steps.png)
*Figma slide shown to the professor: the 5 screens an advisor went through before (My Projects → Overview → Milestones → Detail → Comment form).*

---

## 6. My workflow

```mermaid
flowchart LR
    A[1 Receive<br/>ticket and feedback] --> B[2 Understand<br/>system and roles]
    B --> C[3 Audit<br/>current UI]
    C --> D[4 Design<br/>in Figma]
    D --> E{5 Professor<br/>approval}
    E -- changes --> D
    E -- approved --> F[6 Build<br/>on a feature branch]
    F --> G[7 Compare<br/>with Figma]
    G -- gaps --> F
    G --> H[8 QA<br/>tsc, lint, mobile]
    H --> I[9 Pull request<br/>into dev]
    I --> J{10 Peer review}
    J -- comments --> F
    J -- approved --> K[Merge into dev]
```

### Stage 1: Receive the work
- Inputs: Jira tickets, TA and professor feedback from a meeting, and a 51-minute onboarding recording from the previous developers.
- I turned these into one tracking list: **17 bugs (N1–N17)** and **9 frontend tickets**. For each one I checked whether it was already fixed on the `dev` branch, so I didn't redo a teammate's work.

### Stage 2: Understand the system
- I wrote down the data model (Semester → Team → Project), the business rules, and the flow of each role.
- Example rule: only advisors can approve milestones, but both the advisor and the owner grade.
- I drew sequence diagrams per role (like the one above) to check my understanding with the team.

### Stage 3: Audit the current UI
- Logged in as each role on localhost and walked through every page at **375 px (mobile)** and **1400 px (desktop)**.
- Recorded **15 layout issues (U1–U15)**, each with its file, cause, proposed fix and pass criteria.
- Pass criteria: no horizontal scroll, no button outside its card.
- Rule I kept: **write the list first, don't fix yet.** Fixes happen later on their own branch.

### Stage 4: Design in Figma
- Every change got a **before / after** frame, its empty and error states, and a small presentation deck to walk the professor through it.
- I reused real screenshots for the "before" so the problem was obvious.

### Stage 5: Approval
- The professor approved the designs and answered the open questions:
  - Advisors always see the table, even with a single project.
  - Project Owners get the grading status tab too.
  - The Overview gets a "Grade period" card.

### Stage 6: Build
- One feature branch from `dev`, one ticket scope, no unrelated files.
- Reused existing components (shadcn, TanStack Query hooks) and added small backend changes only where needed.
  - Example: allow admins to read grading periods.

### Stage 7: Compare with Figma
I put each screen next to its Figma frame and fixed every difference before opening the PR (see [section 8](#8-figma-vs-code-review)).

### Stage 8: QA
- `pnpm tsc --noEmit` and `pnpm lint` both pass.
- Tested every role with seed accounts, at 375 px and 1400 px.
- Tested deep links (open a specific grading period) and the undo flows.

### Stage 9–10: Pull request and peer review
- PR into `dev` with a summary, test steps per role, and known leftovers.
- Reviewed by a teammate and an AI review bot. I address the comments on the same branch, and it's merged only after approval.

---

## 7. What I built

> Figma annotations are in Thai, the team's working language. Each image has an English caption.

### A. Advisor: 5 steps → 3 steps

| Figma (approved) | Built |
|---|---|
| ![](images/figma/02-advisor-3-steps.png) | ![](images/code/advisor-overview-waiting-for-you.jpg) |

- **My Projects** table sorted by "Needs attention". Each row is clickable and shows badges: overdue, to approve, no update for 14+ days, on track.
- **Waiting for you** section on the Overview tab:
  - Weekly updates without a comment, with an inline **Send** box.
  - Milestones waiting for approval, with **Approve** and **Request changes** buttons and an **Undo** in the toast.
- **Milestone progress cards** in one row that shrink equally. The colour follows progress: red < 40 %, orange 40–79 %, blue 80–99 %, green 100 %. Each card opens the milestone.
- **Milestone decision** card: Request changes needs a note of at least 10 characters. It also lists every advisor's decision.

| My Projects: Figma before / after | Built |
|---|---|
| ![](images/figma/01-my-projects-before-after.png) | ![](images/code/advisor-my-projects.jpg) |

![Milestone detail](images/code/milestone-detail-decision.jpg)

### B. Grading completeness

**Admin view.** One table of projects × periods. A red **Missing** pill means that side hasn't graded yet. It uses the existing top-right search, offers a "Missing only" filter, and exports to CSV.

| Figma (approved) | Built |
|---|---|
| ![](images/figma/03-admin-completeness.png) | ![](images/code/admin-grading-completeness.jpg) |

**Advisor / Project Owner view.** A **Grading status** tab with a red count. Clicking a Missing pill opens that exact period's grading form and scrolls to it.

| Figma (approved) | Built |
|---|---|
| ![](images/figma/04-advisor-grading-status.png) | ![](images/code/advisor-grading-status.jpg) |

### C. Smaller UI fixes

- **Admin project cards:** button text no longer overflows, and the delete button moved to the bottom-right so the text uses the full width. This was a separate PR.
- **Mobile:** grading period headers and milestone card buttons now wrap inside their cards at 375 px.

| Admin cards | Mobile: grading period | Mobile: milestone card |
|---|---|---|
| ![](images/code/admin-project-cards.jpg) | ![](images/code/mobile-grading-period.jpg) | ![](images/code/mobile-milestone-card.jpg) |

---

## 8. Figma vs code review

Gaps I found when I put the built screens next to Figma, and how I fixed them before the PR:

| Gap found | Fix |
|---|---|
| Timeline went back to 5 steps | Removed the "Show feedback" toggle; comments render inline, so it's 3 steps again |
| Grading matrix looked heavier than the design | Rebuilt the cells as Figma's small pills; equal padding so headers line up with cells |
| The "Grade" button always opened Period 1 | Each Missing pill links to its own period (`?period=N`), and the form auto-opens and scrolls |
| Progress cards wrapped to two rows with 7 milestones | Single-row grid with equal widths and a compact style at 5+ milestones |
| Admin had to open a dialog to reach a project | Project name links straight to the Projects page with the search pre-filled |

---

## 9. Results against the goals

| Goal | Result |
|---|---|
| G1 · comment in ≤ 3 steps | ✅ My Projects → Overview "Waiting for you" → type and **Send** (was 5 screens) |
| G2 · who hasn't graded, on one screen | ✅ Admin › Grading › Completeness, plus a Grading status tab for advisors and owners |
| G3 · one click to the right form | ✅ Each Missing pill opens `?period=N`; the form expands and scrolls into view |
| G4 · no horizontal scroll at 375 px | ✅ on the pages in this PR (U3, U11). 10 audit items are still planned. |
| G5 · Figma before code | ✅ Every screen in the PR has an approved frame |
| G6 · matches the design | ✅ 5 gaps found and fixed before review (table above) |
| G7 · small, reviewed PRs | ✅ 4 PRs; tsc and lint pass; teammate review on each |
| G8 · no duplicate work | ✅ 5 of 9 tickets were already fixed on `dev`; I verified and closed them instead of rebuilding |

## 10. What I learned

- **Design before code saves rework.** Getting approval on a Figma frame is much cheaper than changing merged code.
- **Compare with the design on purpose.** "It works" is not "it matches". The side-by-side check caught 5 gaps.
- **Write the list, then fix.** Auditing first and fixing on a separate branch kept every PR small and easy to review.
- **Check the PR base branch.** I opened my first PR against `main` instead of `dev` by mistake. I fixed it by changing the base, without recreating the PR.
- **Respect teammates' scope.** Before changing shared behaviour (like the single-project redirect), I asked the developer who wrote it.

---

<sub>Screenshots were taken on localhost with seed / test data. Product and university names belong to their owners. Write-up and Figma designs by Phuwanai.</sub>
