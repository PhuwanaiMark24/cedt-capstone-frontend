# 01 · Feedback log: what the TA and professors asked for

[← Back to README](../README.md)

**Source:** a 23-minute feedback meeting between the TA, a professor and the previous developer (recorded, v0.6.5).
I watched the recording and read the transcript. Then I logged in to production as every role and checked each request against the live system (v0.6.9).

People are referred to by role only.

**Status key**

| Mark | Meaning |
|---|---|
| ✅ | Done |
| 🟡 | Partly done |
| ❌ | Not done |
| ❓ | Needs a decision from the TA |

| # | Who | Request / problem | Status when I checked | What happened next |
|---|---|---|---|---|
| A1 | Admin | Some professors had "No Role", so they couldn't be assigned as advisors. Admin couldn't edit a user's role. | ✅ tool / 🟡 data | Role editing existed. I counted the professor accounts still without a role and flagged likely duplicates for the TA to clean up. |
| A2 | Admin | Create company (Project Owner) accounts from a spreadsheet instead of one by one | ✅ | CSV import with preview already shipped |
| A3 | Admin | Students who signed in with SSO still showed "No Role" | 🟡 | The label became "Student · No team" (it means "not in a team yet"). I proposed a clearer label and an admin filter (ticket 8). |
| B1 | Project Owner | Opening Milestones crashed ("Something went wrong"). Urgent, because owners were about to start using it. | ✅ | I verified the fix on production with a test owner account |
| B2 | Project Owner / Admin | The TA had to create a team for every owner | 🟡 | Admins could now pick owners by person, but I found the auto-created team was linked to the wrong company (bug N2). Many-to-many stayed in the backend backlog. |
| C1 | Advisor | Projects from two academic years were mixed together; needed a year filter | ✅ | Later moved into a left-side filter panel (ticket 2) |
| C2 | Advisor / Admin | See ~70 projects at a glance: who has no timeline, who stopped updating, and **who forgot to grade** | 🟡 | Progress filters existed, but "not graded yet" did not. **→ I designed and built Grading completeness (main PR).** |
| C3 | Advisor | "Almost every professor says the UI is hard." Milestone → Weekly update → Comment were stacked like a crêpe cake. | ❌ | **→ I redesigned the advisor flow from 5 steps to 3 (main PR).** |
| D1 | Student | Check whether students can see advisor comments | 🟡 | Students could see them. But owners and advisors only saw their **own** comments (N7), and students couldn't open bi-weekly feedback at all (N16). |
| D2 | All | Who is allowed to comment? | ❓ | Students can't reply. I asked the TA whether they should. |
| E1 | — | Priority: fix the owner issues first, redesign after | — | I followed this order: verify bugs, then design, then build |

## Also checked: the onboarding session

A 51-minute onboarding by the previous developers. I turned it into a system summary covering:

- **Data model:** Semester → User → Team → Project. Each project has 3 sides: student team, owner, advisor.
- **Rules to keep:**
  - Only advisors approve milestones.
  - Both the advisor and the owner grade.
  - Proposals are links.
  - Accepting one team automatically rejects the others.
  - Milestone weights are relative.
- **Problems seen during the demo:**
  - Thai text in CSV exports was garbled in Excel.
  - The Team and User tables were wider than the screen.
  - User search behaved oddly.
  - Approved milestones still showed as Pending.
