# Technical deep dive: Advisor & Grading redesign

[← Back to the case study](README.md)

Three engineering decisions from the main PR, explained in my own words.
The snippets are **simplified** to show the idea; they are not the production code.

---

## 1. Loading grades for many projects at once

**Problem.** The grading table needs grades for *every* project, but the API only returns one project at a time (`/biweekly-grading/periods/:projectId`). An advisor may have several projects; an admin may have dozens.

**Options I considered**

| Option | Pros | Cons |
|---|---|---|
| New backend endpoint returning all projects | One request | Backend work, plus a new permission check; another teammate owns that area |
| A loop of `useQuery` calls | Simple | Not allowed: React hooks can't run inside a loop, because the number of hooks would change between renders |
| **`useQueries` (TanStack Query)** | One hook, any number of queries; reuses the exact cache the project page already uses | One HTTP request per project |

I chose **`useQueries`**. Each project's query uses the same key as its own Bi-Weekly Grading tab. So if you open a project after looking at the table, its grades are already cached, and grading on the project page refreshes the table automatically.

```ts
// simplified
const queries = useQueries({
  queries: projects.map((p) => ({
    queryKey: ["grading-periods", p.id, semester],
    queryFn: () => fetchGradingPeriods(p.id, semester),
    enabled: !!semester,
  })),
});
```

**Turning raw data into cells.** Each project × period × side (advisor / owner) becomes one of four kinds. The UI then only has to switch on `kind`:

```ts
type GradeCell =
  | { kind: "graded"; score: number }
  | { kind: "missing" }      // expected but not given yet → red pill
  | { kind: "no-advisor" }   // project has no advisor → grey dash
  | { kind: "off" };         // period disabled by admin

function toCell(grade, periodEnabled, sideExpected): GradeCell {
  if (grade) return { kind: "graded", score: grade.score };
  if (!periodEnabled) return { kind: "off" };
  if (!sideExpected) return { kind: "no-advisor" };
  return { kind: "missing" };
}
```

Using a discriminated union means TypeScript forces every component to handle all four cases. I can't forget the "no advisor" state.

**Edge cases handled**

- A project whose semester has no grading config returns 404. It is shown as "not configured", not as an error.
- Loading finishes when *any* query has settled, so the table appears without waiting for the slowest project.

---

## 2. One click from "Missing" to the right form

**Problem.** The "Grade" button used to open the project at Period 1. The advisor then had to scroll and expand the right period themselves.

**Solution: put the state in the URL.**

```
/projects/:id?tab=biweekly-grading&semester=1&period=3
```

- The project page reads `tab` and `period` from the URL and passes `focusPeriod={3}` to the grading tab.
- The grading tab waits for its data, opens that period's form, then scrolls to `#grading-period-3`.
- A `useRef` flag makes this happen **once**. Without it, every refetch would scroll the page again while the user is typing.
- The scroll runs twice (after 300 ms and 1 s). The first time, the content above the form is still loading and moves the target down.

```ts
// simplified
const done = useRef(false);
useEffect(() => {
  if (!focusPeriod || done.current || !data) return;
  done.current = true;
  openForm(focusPeriod);
  const scroll = () =>
    document.getElementById(`grading-period-${focusPeriod}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(scroll, 300);
  setTimeout(scroll, 1000);
}, [focusPeriod, data]);
```

**Why the URL and not React state?** The link works from anywhere: the advisor table, the admin dialog, or a message to a colleague. The browser Back button also behaves as expected. When the user switches tabs, I remove `period` from the URL so the page doesn't jump again.

---

## 3. Approve with Undo

**Problem.** Approving a milestone from the "Waiting for you" list is one click. That's fast, but easy to mis-click.

**Solution.** After a decision, show a toast with an **Undo** action. Undo deletes the feedback that was just created.

```ts
// simplified
const { id } = await createFeedback({ decision: "APPROVE" });
toast.success("Milestone approved", {
  action: { label: "Undo", onClick: () => deleteFeedback(id) },
});
```

**Why this is safe.** I checked the backend before building it. Deleting a feedback recalculates the milestone's approval status (the same logic that decides consensus between advisors). So after Undo, the milestone really goes back to *Pending*. It doesn't keep a stale "Approved" badge.

I verified it on localhost: Approve → Undo → status is Pending again.

**Related rule.** "Request changes" requires a note of at least 10 characters, because the team needs to know *what* to change.

---

## Other details

- **Progress card colours:** red < 40 %, orange 40–79 %, blue 80–99 %, green 100 %. Each band has a gradient strip. The cards use `grid-template-columns: repeat(n, minmax(7rem, 1fr))`, so 7 milestones stay on one row and shrink equally.
- **Sorting by attention:** each project gets a score from overdue milestones, milestones waiting for approval, and days since the last update. The worst ones come first.
- **Small backend changes:**
  - Admins can read grading periods.
  - The comment API returns the author's user type, so the UI can label comments "Advisor" or "Project Owner".
