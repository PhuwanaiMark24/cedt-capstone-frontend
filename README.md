# CEDT Capstone Platform: My Frontend Work

I'm a frontend developer on **CEDT Capstone**, the platform a university uses to run its year-long capstone projects. TAs, professors, partner companies and students all use it in production.

This repo collects **everything I contribute** to it: case studies, the code I wrote, and the research behind each change. It grows as I ship more work.

🇹🇭 [อ่านภาษาไทย](README.th.md)

![Before and after](case-studies/01-advisor-grading-redesign/images/hero-before-after.png)

| | |
|---|---|
| **Role** | Frontend developer (student team) · Nov 2026 – present |
| **Stack** | Next.js 15 · TypeScript · Tailwind CSS · shadcn/ui · TanStack Query · NextAuth · Prisma |
| **How I work** | Feedback → verify → design in Figma → approval → build → compare with Figma → peer-reviewed PR |
| **So far** | 4 PRs · 11 feedback items analysed · 17 bugs found · 15 UI issues audited · 10 tickets |

> The platform's repository belongs to the university and is private. Code here is **only what I wrote**, shared with the course instructor's permission. Screenshots use localhost seed / test data.

---

## Case studies

| # | Case study | Problem → result | Status |
|---|---|---|---|
| 01 | [**Advisor & Grading Dashboard Redesign**](case-studies/01-advisor-grading-redesign/README.md) | Advisors needed 5 screens to comment, and nobody could see who forgot to grade → **3 steps**, **one table** of missing grades, **one click** to the right form | PR #40 in review |

## Pull requests

| PR | What | Case study | Status |
|---|---|---|---|
| #32 | Admin project cards: badge row, progress on every card, equal heights | — | Merged |
| #33 | Student Teams page redesign | — | Merged |
| #34 | Admin card button overflow, delete button placement | — | Merged |
| #40 | Advisor redesign + grading completeness (19 files, +2,859 / −566) | [01](case-studies/01-advisor-grading-redesign/README.md) | In review |

Full diffs: [`code-samples/patches/`](code-samples/patches/) · Files I created: [`code-samples/`](code-samples/)

## Project-wide research

These are shared by every case study:

| Doc | What's inside |
|---|---|
| [Feedback log](docs/01-feedback-log.md) | 11 requests from the TA and professors, each checked on production |
| [Bug log](docs/02-bug-log.md) | 17 bugs I found by running a full semester cycle on production |
| [UI audit](docs/03-ui-audit.md) | 15 layout issues at 375 px and 1400 px, with fix specs |
| [Tickets & PRs](docs/04-tickets-and-prs.md) | Every ticket I was assigned, and what happened to it |

## Repo structure

```
README.md                 ← you are here
case-studies/
  01-advisor-grading-redesign/
    README.md             ← the story: problem, process, Figma vs built, results
    technical-deep-dive.md
    images/
code-samples/             ← code I wrote (all PRs)
  patches/                ← full diff of each PR
docs/                     ← research shared by all case studies
```

**Adding new work.** Each new feature gets:

- a folder `case-studies/NN-name/`
- its files in `code-samples/`
- its patch in `code-samples/patches/`
- a row in the tables above
