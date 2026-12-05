"use client";

import { format } from "date-fns";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

// Colour bands for a milestone's completion
const band = (percent: number, completed: boolean) => {
  if (completed || percent >= 100)
    return {
      label: "Completed",
      gradient: "from-emerald-500 to-green-400",
      text: "from-emerald-600 to-green-500",
      soft: "from-emerald-50",
    };
  if (percent >= 80)
    return {
      label: "Almost done",
      gradient: "from-blue-600 to-sky-400",
      text: "from-blue-700 to-sky-500",
      soft: "from-blue-50",
    };
  if (percent >= 40)
    return {
      label: "In progress",
      gradient: "from-orange-500 to-amber-400",
      text: "from-orange-600 to-amber-500",
      soft: "from-orange-50",
    };
  return {
    label: "Just started",
    gradient: "from-red-500 to-rose-400",
    text: "from-red-600 to-rose-500",
    soft: "from-red-50",
  };
};

/**
 * One colourful card per milestone with its completion %, instead of a
 * progress bar. Click a card to open the milestone.
 */
export function MilestoneProgressCards({
  projectId,
  milestones,
}: {
  projectId: string;
  milestones: Array<Milestone>;
}) {
  if (milestones.length === 0) return null;
  const now = new Date();
  // Many milestones → smaller text so every card still fits on one row
  const compact = milestones.length >= 5;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">Milestone progress</h3>
      {/* Always one row: cards share the width equally. On a narrow screen
          the row scrolls sideways instead of wrapping. */}
      <div className="overflow-x-auto pb-1">
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${milestones.length}, minmax(7rem, 1fr))`,
          }}
        >
          {milestones.map((m) => {
            const completed = m.status === "COMPLETED";
            // A completed milestone is 100% even if the team never moved the slider
            const percent = completed
              ? 100
              : Math.round(m.completionPercentage ?? 0);
            const overdue = !completed && new Date(m.dueDate) < now;
            const c = band(percent, completed);
            return (
              <Link
                key={m.id}
                href={`/projects/${projectId}/milestones/${m.id}`}
                className={`group relative min-w-0 overflow-hidden rounded-xl border bg-gradient-to-br ${c.soft} to-white ${compact ? "p-3" : "p-4"} shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${overdue ? "ring-2 ring-red-400" : ""}`}
              >
                {/* Colour strip */}
                <div
                  className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${c.gradient}`}
                />
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`line-clamp-2 font-medium break-words ${compact ? "text-xs" : "text-sm"}`}
                    title={m.name}
                  >
                    {m.name}
                  </p>
                  <ChevronRightIcon className="text-muted-foreground group-hover:text-primary size-4 shrink-0" />
                </div>
                <p
                  className={`mt-2 bg-gradient-to-r ${c.text} bg-clip-text font-bold text-transparent ${compact ? "text-2xl" : "text-3xl"}`}
                >
                  {percent}%
                </p>
                <p className="text-muted-foreground mt-1 truncate text-xs">
                  {overdue ? (
                    <span className="font-medium text-red-600">
                      Overdue · due {format(new Date(m.dueDate), "MMM d")}
                    </span>
                  ) : (
                    `${c.label} · due ${format(new Date(m.dueDate), "MMM d")}`
                  )}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
