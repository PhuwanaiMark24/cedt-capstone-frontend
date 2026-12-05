# 03 · UI audit: overlap and overflow (U1–U15)

[← Back to README](../README.md)

**Method.** I logged in as all 4 roles on localhost and opened every page at **1400 px** and **375 px**.

**Pass criteria for every page**

- `document.documentElement.scrollWidth === clientWidth` (no horizontal scroll)
- No button or badge outside its card
- The desktop layout stays the same unless the change is intended

**Rule.** List first, fix later. Each item records the file, the likely cause, the proposed Tailwind fix and the pass condition. That way the fix can be done later in a small, separate branch.

| # | Page | Role | Screen | Problem | Priority | Status |
|---|---|---|---|---|---|---|
| U1 | Manage (My Projects) | Advisor | All | An advisor with one project was redirected away and never saw the table or filters | 🔴 High | ✅ Fixed in main PR (asked the teammate who wrote the redirect first) |
| U2 | Admin › Users | Admin | Both | Edit, Reset password and Delete buttons fell off the right edge | 🔴 High | Planned |
| U11 | Milestones timeline | Student | Mobile | "+ Update" floated outside the card; 60 px horizontal scroll | 🔴 High | ✅ Fixed in main PR |
| U3 | Bi-weekly grading | Advisor, Owner | Mobile | "Period 1: Week 1–2" broke into 4 lines; badges overflowed | 🟠 Medium | ✅ Fixed in main PR |
| U12 | Milestones calendar | All | Mobile | 55 px horizontal scroll; Today button outside the card | 🟠 Medium | Planned |
| U4 | Admin › Teams | Admin | Mobile | Team name overlapped the buttons | 🟠 Medium | Planned |
| U5 | Admin › Grading | Admin | Mobile | 58 px overflow; Create Config off screen | 🟠 Medium | Planned |
| U6 | Admin › Versions | Admin | Mobile | Input and Add / Archive overflow | 🟠 Medium | Planned |
| U13 | Milestone view switcher | All | Mobile | "Board" dropped to its own line | 🟢 Low | Planned |
| U14 | Milestone card | All | All | "0 feedback(s)" misaligned; banner said "Overdue — Overdue" | 🟢 Low | Planned |
| U15 | Breadcrumb | All | Mobile | A long project name hit the edge | 🟢 Low | Planned |
| U7 | Admin › Progress | Admin | Mobile | Status badges overflowed | 🟢 Low | Planned |
| U8 | Admin › Projects | Admin | Both | "View Progress" text overflowed its button | 🟢 Low | ✅ Fixed (separate PR) |
| U9 | My Projects table | Advisor, Owner | All | Advisor column listed 4 names, so rows were very tall | 🟢 Low | ✅ Fixed in main PR ("A +3") |
| U10 | Project tabs | Advisor, Owner | Mobile | "Bi-Weekly Grading" tab text touched the edges | 🟢 Low | Planned |

## Example of one entry (U11)

- **Cause:** the title, the edit and delete icons and "+ Update" were all forced onto one row (`flex items-center`, no wrap).
- **Fix:**
  - Outer row → `flex flex-wrap items-start justify-between gap-2`
  - Title → `min-w-0 flex-1 basis-48`
  - Button group → `shrink-0`
  - "+ Update" → `h-8 px-3` (easier to tap)
- **Pass:** at 375 px the title uses the full line, buttons wrap below it, and nothing scrolls sideways. At 1400 px nothing changes.
