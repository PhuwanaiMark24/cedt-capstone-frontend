# 02 · Bug log: what I found by walking the real flow

[← Back to README](../README.md)

**How I tested.** On production I ran one complete cycle on a throw-away test project, then deleted everything I created:

1. Admin creates the project.
2. Student sends a proposal.
3. Admin exports it to CSV, accepts the team and assigns an advisor.
4. Student creates a milestone and a weekly update.
5. Advisor comments, approves and grades.
6. Owner comments and grades.
7. Student reads the feedback.

I found **17 issues that were not in the meeting feedback**.

**Comparing against `dev`.** The team was also pushing fixes, so I checked every item against the latest commits on `dev` before touching code. This way I never redid a teammate's work.

| # | Role | Bug | Impact | Result |
|---|---|---|---|---|
| N1 | Student | Due date stored as 23:59 UTC, so it showed as the **next day** in Thailand | Everyone saw deadlines one day late | Fixed by team (timezone migration) |
| N2 | Admin | An auto-created owner team was linked to another company | Wrong company name in the CSV sent to companies | Fixed by team |
| N3 | Admin | CSV export had no UTF-8 BOM | Thai text garbled in Excel | Fixed by team |
| N4 | Admin | The owner-team picker also listed student and advisor teams (479 items) | Easy to pick the wrong team | Fixed by team |
| N5 | Student | A disabled project still accepted proposals through a direct link | "Disabled" didn't really close it | Partly fixed |
| N6 | Owner | Owners saw Create Milestone, Add Update and Assign Advisor | Owners could do students' and admins' work (permission rule too broad) | Fixed by team |
| N7 | Owner / Advisor | The weekly update showed only **your own** comments, although the API returned all of them | Owner and advisor couldn't see each other's comments | Fixed by team. **My redesign also shows every comment inline, with the author's role.** |
| N8 | Advisor | After Approve, the milestone still showed Pending | Advisors couldn't really approve a plan | Fixed by team. **My Undo uses the same sync logic.** |
| N9 | Advisor / Owner | A period showed "Complete" when only one side had graded | Missing owner grades were hidden | Fixed by team. **Grading completeness now shows each side separately.** |
| N10 | Owner | The owner's grading form was labelled "Advisor Feedback" | Wrong label | Fixed (ticket 3) |
| N11 | Admin | Admin Projects opened on an empty future year | TA had to switch the year every visit | Fixed (ticket 4) |
| N12 | Admin | After Accept, the card still said "Not assigned yet" until refresh | Unclear whether Accept worked | Fixed (ticket 5) |
| N13 | All | The Advisor column showed the team name, not the professor | Hard to read | Fixed by team |
| N14 | All | The login page reloaded itself and cleared the typed username | Users had to type it again | Fixed (ticket 6) |
| N15 | Admin | Two admin pages counted projects differently (38 vs 114) | Numbers didn't match | Partly fixed |
| N16 | Student | Students couldn't open bi-weekly grades or feedback (403) | Feedback written for students never reached them | ❓ Question for the TA |
| N17 | Student | Manage My Project jumped straight to the latest project | Students with several projects couldn't choose | Fixed (ticket 7) |

## Things that already worked (kept untouched)

- Admin: create project, pick owner by person, export CSV, accept proposal, assign advisor.
- Student: proposal link, milestones, weekly updates.
- Advisor: comment, approve, grade. Owner: comment and grade, with no Approve button, as the rules require.
- The "New comment" notification reaches students.
