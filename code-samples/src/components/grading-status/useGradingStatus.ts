"use client";

import type {
  GradingPeriodWithGrades,
  Semester,
} from "@/types/api/v1/biweekly-grading";
import { getProjectBiWeeklyGradingQueryOptions } from "@/utils/api/functions/query/biweekly-grading";
import { useQueries } from "@tanstack/react-query";

export type GradeSide = "advisor" | "owner";

export type GradeCell =
  | { kind: "graded"; score: number; by: string | null; at: string }
  | { kind: "missing" }
  | { kind: "no-advisor" }
  | { kind: "off" };

export interface StatusPeriod {
  periodNumber: number;
  weekStart: number;
  weekEnd: number;
}

export interface GradingStatusRow {
  project: ProjectOverviewRow;
  /** Which side the signed-in user grades for this project (null for admins) */
  viewerSide: GradeSide | null;
  cells: Record<number, { advisor: GradeCell; owner: GradeCell }>;
  error: "not-configured" | "error" | null;
}

const toCell = (
  grade: GradingPeriodWithGrades["reviewerGrade"],
  enabled: boolean,
  expected: boolean,
): GradeCell => {
  if (grade) {
    return {
      kind: "graded",
      score: grade.score,
      by: grade.submittedBy?.name ?? null,
      at: grade.updatedAt ?? grade.lastUpdated,
    };
  }
  if (!enabled) return { kind: "off" };
  if (!expected) return { kind: "no-advisor" };
  return { kind: "missing" };
};

const httpStatus = (error: unknown) =>
  (error as { response?: { status?: number } } | null)?.response?.status;

/**
 * Loads bi-weekly grades for each project (one request per project, same
 * endpoint as the project's Bi-Weekly Grading tab) and turns them into a
 * project × period grid of "graded / missing / no advisor / off" cells.
 */
export function useGradingStatus({
  projects,
  semester,
  enabled = true,
}: {
  projects: Array<ProjectOverviewRow>;
  semester: Semester | undefined;
  enabled?: boolean;
}) {
  const queries = useQueries({
    queries: projects.map((project) => ({
      ...getProjectBiWeeklyGradingQueryOptions({
        projectId: project.id,
        semester,
      }),
      enabled: enabled && !!semester,
    })),
  });

  const periodsByNumber = new Map<number, StatusPeriod>();
  const rows: Array<GradingStatusRow> = projects.map((project, index) => {
    const query = queries[index];
    const viewerSide: GradeSide | null =
      project.relation === "REVIEWING"
        ? "advisor"
        : project.relation === "OWNED"
          ? "owner"
          : null;

    if (query?.isError) {
      return {
        project,
        viewerSide,
        cells: {},
        error: httpStatus(query.error) === 404 ? "not-configured" : "error",
      };
    }

    const periods = query?.data?.data?.gradingPeriods ?? [];
    const advisorExpected = project.advisorNames.length > 0;
    const cells: GradingStatusRow["cells"] = {};
    for (const period of periods) {
      if (!periodsByNumber.has(period.periodNumber)) {
        periodsByNumber.set(period.periodNumber, {
          periodNumber: period.periodNumber,
          weekStart: period.weekStart,
          weekEnd: period.weekEnd,
        });
      }
      cells[period.periodNumber] = {
        advisor: toCell(
          period.reviewerGrade,
          period.isEnabled,
          advisorExpected,
        ),
        owner: toCell(period.projectOwnerGrade, period.isEnabled, true),
      };
    }
    return { project, viewerSide, cells, error: null };
  });

  const settled = queries.filter((q) => !q.isLoading && !q.isPending);
  const isLoading =
    enabled && !!semester && projects.length > 0 && settled.length === 0;
  const isFetching = queries.some((q) => q.isFetching);
  const notConfigured =
    rows.length > 0 && rows.every((row) => row.error === "not-configured");

  return {
    rows,
    periods: [...periodsByNumber.values()].sort(
      (a, b) => a.periodNumber - b.periodNumber,
    ),
    isLoading,
    isFetching,
    notConfigured,
  };
}

/** Number of missing grades for one side, counting periods up to `upTo` */
export const countMissing = (
  row: GradingStatusRow,
  side: GradeSide,
  upTo: number,
) =>
  Object.entries(row.cells).filter(
    ([number, cell]) => Number(number) <= upTo && cell[side].kind === "missing",
  ).length;

/** First period (lowest number, up to `upTo`) still missing a grade for `side` */
export const firstMissingPeriod = (
  row: GradingStatusRow,
  side: GradeSide,
  upTo: number,
) => {
  const numbers = Object.keys(row.cells)
    .map(Number)
    .filter((n) => n <= upTo && row.cells[n][side].kind === "missing")
    .sort((a, b) => a - b);
  return numbers[0] ?? null;
};

/** Link to a project's Bi-Weekly Grading tab with one period's form open */
export const gradePeriodHref = (
  projectId: string,
  semester: Semester,
  periodNumber: number,
) =>
  `/projects/${projectId}?tab=biweekly-grading&semester=${semester}&period=${periodNumber}`;
