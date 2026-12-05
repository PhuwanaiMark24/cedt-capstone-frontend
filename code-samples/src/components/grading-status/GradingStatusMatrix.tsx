"use client";

import { Button } from "@/components/ui/shadcn/button";
import { Card, CardContent } from "@/components/ui/shadcn/card";
import { Checkbox } from "@/components/ui/shadcn/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/shadcn/dialog";
import { Input } from "@/components/ui/shadcn/input";
import { Label } from "@/components/ui/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/shadcn/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/shadcn/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/shadcn/tooltip";
import type { Semester } from "@/types/api/v1/biweekly-grading";
import { getSemesterLabel } from "@/utils/semester";
import { format } from "date-fns";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  DownloadIcon,
  ExternalLinkIcon,
  InfoIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  countMissing,
  firstMissingPeriod,
  gradePeriodHref,
  type GradeCell,
  type GradeSide,
  type GradingStatusRow,
  type StatusPeriod,
} from "./useGradingStatus";

interface GradingStatusMatrixProps {
  /** admin: every project, both sides · viewer: an advisor / project owner */
  mode: "admin" | "viewer";
  rows: Array<GradingStatusRow>;
  periods: Array<StatusPeriod>;
  isLoading: boolean;
  notConfigured: boolean;
  semester: Semester;
  onSemesterChange: (semester: Semester) => void;
  /** Label of the academic year shown (e.g. "2569") */
  yearLabel?: string;
  /** Extra filter controls shown before Semester (e.g. the admin's year picker) */
  extraFilters?: ReactNode;
  /** Admin only: open the grading configuration tab */
  onOpenSettings?: () => void;
  /** Search text from outside (Admin › Grading's search box); hides the built-in box */
  externalSearch?: string;
}

const SIDE_LABEL: Record<GradeSide, string> = { advisor: "Adv", owner: "PO" };
const SIDE_NAME: Record<GradeSide, string> = {
  advisor: "Advisor team",
  owner: "Project Owner team",
};

// Pill styles follow the approved Figma (N2/2 FINAL)
function CellValue({ cell }: { cell: GradeCell }) {
  const base =
    "inline-flex h-6 w-14 items-center justify-center rounded text-xs font-semibold";
  switch (cell.kind) {
    case "graded":
      return (
        <span className={`${base} bg-green-100 text-green-800`}>
          {cell.score}
        </span>
      );
    case "missing":
      return (
        <span
          className={`${base} border border-red-300 bg-red-50 text-red-600`}
        >
          Missing
        </span>
      );
    case "no-advisor":
      return (
        <span className={`${base} text-muted-foreground font-normal`}>—</span>
      );
    default:
      return (
        <span className={`${base} bg-muted text-muted-foreground font-normal`}>
          Off
        </span>
      );
  }
}

const cellDetail = (cell: GradeCell, side: GradeSide) => {
  switch (cell.kind) {
    case "graded":
      return `${cell.score}/5 · Graded${cell.by ? ` by ${cell.by}` : ""}${
        cell.at ? ` · ${format(new Date(cell.at), "d MMM yyyy, HH:mm")}` : ""
      }`;
    case "missing":
      return `No grade submitted by the ${side === "advisor" ? "advisor" : "project owner"} team for this period`;
    case "no-advisor":
      return "No advisor assigned to this project";
    default:
      return "Period disabled by admin";
  }
};

function GradeCellBox({
  row,
  period,
  mode,
  onGrade,
}: {
  row: GradingStatusRow;
  period: StatusPeriod;
  mode: "admin" | "viewer";
  /** Open the grading form of this period (viewer's own missing grade) */
  onGrade?: (periodNumber: number) => void;
}) {
  const cell = row.cells[period.periodNumber];
  if (!cell) {
    return <span className="text-muted-foreground text-xs">—</span>;
  }
  const sides: Array<GradeSide> = ["advisor", "owner"];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="grid w-fit cursor-default grid-cols-[2rem_auto] items-center gap-x-2 gap-y-1.5">
          {sides.map((side) => (
            <div key={side} className="contents">
              <span className="text-muted-foreground text-xs">
                {mode === "viewer" && row.viewerSide === side
                  ? "You"
                  : SIDE_LABEL[side]}
              </span>
              {onGrade &&
              cell[side].kind === "missing" &&
              (mode === "admin" || row.viewerSide === side) ? (
                <button
                  type="button"
                  title={
                    mode === "admin"
                      ? "See this project's grades"
                      : `Grade Period ${period.periodNumber}`
                  }
                  className="focus-visible:ring-primary rounded transition hover:-translate-y-px hover:shadow focus-visible:ring-2 focus-visible:outline-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    onGrade(period.periodNumber);
                  }}
                >
                  <CellValue cell={cell[side]} />
                </button>
              ) : (
                <CellValue cell={cell[side]} />
              )}
            </div>
          ))}
        </div>
      </TooltipTrigger>
      <TooltipContent className="max-w-72 space-y-1 text-xs">
        <p className="font-semibold">
          Period {period.periodNumber} · Week {period.weekStart}–
          {period.weekEnd}
        </p>
        {sides.map((side) => (
          <p key={side}>
            <span className="font-medium">{SIDE_NAME[side]}:</span>{" "}
            {cellDetail(cell[side], side)}
          </p>
        ))}
      </TooltipContent>
    </Tooltip>
  );
}

function StatTile({
  value,
  label,
  tone = "default",
}: {
  value: number | string;
  label: string;
  tone?: "default" | "red";
}) {
  return (
    <div
      className={`rounded-lg border p-4 ${tone === "red" ? "border-red-200 bg-red-50" : "bg-card"}`}
    >
      <div
        className={`text-2xl font-bold ${tone === "red" ? "text-red-700" : ""}`}
      >
        {value}
      </div>
      <div className="text-muted-foreground text-sm">{label}</div>
    </div>
  );
}

function StateMessage({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="py-12 text-center">
        <div className="mx-auto mb-3 flex justify-center">{icon}</div>
        <h3 className="text-lg font-semibold">{title}</h3>
        {children}
      </CardContent>
    </Card>
  );
}

const csvEscape = (value: string) => `"${value.replace(/"/g, '""')}"`;

/**
 * Project × period table of bi-weekly grades. Shows which project is missing
 * a grade, for which period and from whom. Shared by Admin › Grading ›
 * Completeness and My Projects › Grading status.
 */
export function GradingStatusMatrix({
  mode,
  rows,
  periods,
  isLoading,
  notConfigured,
  semester,
  onSemesterChange,
  yearLabel,
  extraFilters,
  onOpenSettings,
  externalSearch,
}: GradingStatusMatrixProps) {
  const router = useRouter();
  // Admin: the project whose grades are shown in the detail dialog
  const [detailRow, setDetailRow] = useState<GradingStatusRow | null>(null);
  const lastPeriod = periods[periods.length - 1]?.periodNumber ?? 0;
  const [upTo, setUpTo] = useState<number>(0);
  const [missingOnly, setMissingOnly] = useState(true);
  const [ownSearch, setSearch] = useState("");
  const search = externalSearch ?? ownSearch;

  // Default "Show periods up to" = the last period once periods are known
  useEffect(() => {
    if (lastPeriod && (!upTo || upTo > lastPeriod)) setUpTo(lastPeriod);
  }, [lastPeriod, upTo]);

  const limit = upTo || lastPeriod;
  const shownPeriods = periods.filter((p) => p.periodNumber <= limit);

  // Missing grades that matter for this table: both sides for admins,
  // only the viewer's own side for advisors / project owners
  const missingFor = (row: GradingStatusRow) =>
    mode === "admin" || !row.viewerSide
      ? countMissing(row, "advisor", limit) + countMissing(row, "owner", limit)
      : countMissing(row, row.viewerSide, limit);

  const configuredRows = useMemo(
    () => rows.filter((row) => row.error === null),
    [rows],
  );

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return configuredRows
      .filter((row) => !missingOnly || missingFor(row) > 0)
      .filter(
        (row) =>
          !term ||
          [
            row.project.name,
            row.project.studentTeamName,
            row.project.ownerTeamName,
          ].some((v) => v?.toLowerCase().includes(term)),
      )
      .sort(
        (a, b) =>
          missingFor(b) - missingFor(a) ||
          a.project.name.localeCompare(b.project.name),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configuredRows, missingOnly, search, limit, mode]);

  const advisorMissing = configuredRows.reduce(
    (sum, row) => sum + countMissing(row, "advisor", limit),
    0,
  );
  const ownerMissing = configuredRows.reduce(
    (sum, row) => sum + countMissing(row, "owner", limit),
    0,
  );
  const mineMissing = configuredRows.reduce(
    (sum, row) =>
      sum + (row.viewerSide ? countMissing(row, row.viewerSide, limit) : 0),
    0,
  );
  const othersMissing = configuredRows.reduce((sum, row) => {
    if (!row.viewerSide) return sum;
    const other: GradeSide = row.viewerSide === "advisor" ? "owner" : "advisor";
    return sum + countMissing(row, other, limit);
  }, 0);
  // Fully graded projects hidden by "Missing only" (not the ones hidden by search)
  const hiddenComplete = missingOnly
    ? configuredRows.filter(
        (row) =>
          missingFor(row) === 0 &&
          (!search.trim() ||
            row.project.name
              .toLowerCase()
              .includes(search.trim().toLowerCase())),
      ).length
    : 0;

  const exportCsv = () => {
    const lines = [
      [
        "Project",
        "Student team",
        "Project owner",
        "Period",
        "Weeks",
        "Missing from",
      ]
        .map(csvEscape)
        .join(","),
    ];
    for (const row of visibleRows) {
      for (const period of shownPeriods) {
        const cell = row.cells[period.periodNumber];
        if (!cell) continue;
        for (const side of ["advisor", "owner"] as const) {
          if (cell[side].kind !== "missing") continue;
          lines.push(
            [
              row.project.name,
              row.project.studentTeamName ?? "",
              row.project.ownerTeamName ?? "",
              `Period ${period.periodNumber}`,
              `Week ${period.weekStart}-${period.weekEnd}`,
              SIDE_NAME[side],
            ]
              .map(csvEscape)
              .join(","),
          );
        }
      }
    }
    // BOM so Excel reads Thai names correctly
    const blob = new Blob(["﻿" + lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `missing-grades-${yearLabel ?? "year"}-${semester.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const vertical = mode === "viewer";
  const filters = (
    <div
      className={
        vertical
          ? "flex flex-col gap-4 [&_button[role=combobox]]:w-full"
          : "flex flex-wrap items-end gap-3"
      }
    >
      {extraFilters}
      <div className="space-y-1">
        <Label className="text-xs">Semester</Label>
        <Select
          value={semester}
          onValueChange={(v) => onSemesterChange(v as Semester)}
        >
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="SEMESTER_1">Semester 1</SelectItem>
            <SelectItem value="SEMESTER_2">Semester 2</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {periods.length > 0 && (
        <div className="space-y-1">
          <Label className="text-xs">Show periods up to</Label>
          <Select
            value={String(limit)}
            onValueChange={(v) => setUpTo(Number(v))}
          >
            <SelectTrigger className="w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {periods.map((p) => (
                <SelectItem key={p.periodNumber} value={String(p.periodNumber)}>
                  Period {p.periodNumber} (Week {p.weekStart}–{p.weekEnd})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {mode === "admin" && externalSearch === undefined && (
        <div className="space-y-1">
          <Label className="text-xs">Project</Label>
          <Input
            value={ownSearch}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects…"
            className="w-56"
          />
        </div>
      )}
      <label className="flex h-9 cursor-pointer items-center gap-2 text-sm">
        <Checkbox
          checked={missingOnly}
          onCheckedChange={(checked) => setMissingOnly(checked === true)}
        />
        Missing only
      </label>
      {mode === "admin" && (
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          onClick={exportCsv}
          disabled={visibleRows.length === 0}
        >
          <DownloadIcon className="size-4" />
          Export CSV
        </Button>
      )}
    </div>
  );

  let body: ReactNode;
  if (isLoading) {
    body = (
      <div className="text-muted-foreground py-12 text-center text-sm">
        Loading grading status...
      </div>
    );
  } else if (rows.length === 0) {
    body = (
      <StateMessage
        icon={<InfoIcon className="text-muted-foreground size-8" />}
        title="No projects"
      >
        <p className="text-muted-foreground mt-2 text-sm">
          There are no projects for this academic year.
        </p>
      </StateMessage>
    );
  } else if (notConfigured) {
    body = (
      <StateMessage
        icon={<AlertCircleIcon className="size-8 text-amber-600" />}
        title={`Grading isn't set up for ${yearLabel ? `${yearLabel} · ` : ""}${getSemesterLabel(semester)}`}
      >
        <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm">
          {mode === "admin"
            ? "Add grading periods for this semester before you can track missing grades."
            : "Ask an administrator to add grading periods for this semester."}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              onSemesterChange(
                semester === "SEMESTER_1" ? "SEMESTER_2" : "SEMESTER_1",
              )
            }
          >
            Switch semester
          </Button>
          {mode === "admin" && onOpenSettings && (
            <Button size="sm" onClick={onOpenSettings}>
              Open grading settings
            </Button>
          )}
        </div>
      </StateMessage>
    );
  } else if (visibleRows.length === 0 && missingOnly && !search.trim()) {
    body = (
      <StateMessage
        icon={<CheckCircle2Icon className="size-8 text-green-600" />}
        title="All grades are in"
      >
        <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm">
          {mode === "admin"
            ? `Every enabled period up to Period ${limit} has a grade from both the advisor and the project owner.`
            : `You have graded every enabled period up to Period ${limit}.`}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setMissingOnly(false)}
        >
          Show all projects
        </Button>
      </StateMessage>
    );
  } else {
    body = (
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-56 px-4 py-3 align-top">
                Project
              </TableHead>
              {shownPeriods.map((p) => (
                <TableHead
                  key={p.periodNumber}
                  className="min-w-28 px-4 py-3 align-top"
                >
                  <div>Period {p.periodNumber}</div>
                  <div className="text-muted-foreground text-xs font-normal">
                    Week {p.weekStart}–{p.weekEnd}
                  </div>
                </TableHead>
              ))}
              {mode === "viewer" && (
                <TableHead className="bg-card sticky right-0 min-w-44" />
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={shownPeriods.length + 2}
                  className="text-muted-foreground py-8 text-center"
                >
                  No projects match these filters.
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map((row) => {
                const missing = missingFor(row);
                const nextPeriod =
                  mode === "viewer" && row.viewerSide
                    ? firstMissingPeriod(row, row.viewerSide, limit)
                    : null;
                const href =
                  nextPeriod !== null
                    ? gradePeriodHref(row.project.id, semester, nextPeriod)
                    : null;
                return (
                  <TableRow
                    key={row.project.id}
                    className={`group ${href ? "hover:bg-muted/50 cursor-pointer" : ""}`}
                    onClick={href ? () => router.push(href) : undefined}
                  >
                    <TableCell className="min-w-56 px-4 py-4 align-middle whitespace-normal">
                      <div className="flex flex-wrap items-center gap-2">
                        {mode === "admin" ? (
                          <Link
                            href={`/admin/projects?search=${encodeURIComponent(row.project.name)}`}
                            className="text-primary text-left font-medium hover:underline"
                            title="Open in Admin › Projects"
                          >
                            {row.project.name}
                          </Link>
                        ) : (
                          <span className="group-hover:text-primary font-medium">
                            {row.project.name}
                          </span>
                        )}
                      </div>
                      {missing > 0 && (
                        <span className="mt-1 inline-block rounded-full border border-red-200 bg-red-50 px-2 text-xs font-medium text-red-600">
                          {missing} {mode === "viewer" ? "to grade" : "missing"}
                        </span>
                      )}
                      <div className="text-muted-foreground text-xs">
                        {row.project.studentTeamName ?? "No student team"}
                        {row.project.ownerTeamName &&
                          ` · PO: ${row.project.ownerTeamName}`}
                      </div>
                    </TableCell>
                    {shownPeriods.map((p) => (
                      <TableCell
                        key={p.periodNumber}
                        className="px-4 py-4 align-middle"
                      >
                        <GradeCellBox
                          row={row}
                          period={p}
                          mode={mode}
                          onGrade={(n) =>
                            mode === "admin"
                              ? setDetailRow(row)
                              : router.push(
                                  gradePeriodHref(row.project.id, semester, n),
                                )
                          }
                        />
                      </TableCell>
                    ))}
                    {mode === "viewer" && (
                      <TableCell className="bg-card sticky right-0 px-4 py-4 text-right align-middle">
                        {href && nextPeriod !== null && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(href);
                            }}
                          >
                            Grade Period {nextPeriod}
                            <ArrowRightIcon className="size-4" />
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    );
  }

  const showSummary = !isLoading && !notConfigured && rows.length > 0;

  const content = (
    <div className="space-y-4">
      {!vertical && filters}

      {showSummary && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {mode === "admin" ? (
              <>
                <StatTile
                  value={advisorMissing + ownerMissing}
                  label="Grades missing"
                  tone={advisorMissing + ownerMissing > 0 ? "red" : "default"}
                />
                <StatTile
                  value={`${visibleRows.length} of ${configuredRows.length}`}
                  label="Projects shown"
                />
                <StatTile
                  value={advisorMissing}
                  label="Advisor grades missing"
                />
                <StatTile
                  value={ownerMissing}
                  label="Project Owner grades missing"
                />
              </>
            ) : (
              <>
                <StatTile value={configuredRows.length} label="Your projects" />
                <StatTile
                  value={mineMissing}
                  label="Grades you still need to give"
                  tone={mineMissing > 0 ? "red" : "default"}
                />
                <StatTile
                  value={othersMissing}
                  label="Grades missing from the other side"
                />
                <StatTile value={shownPeriods.length} label="Periods shown" />
              </>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
            <InfoIcon className="mt-0.5 size-4 shrink-0" />
            <p>
              Periods don&apos;t have due dates yet, so upcoming periods also
              count as Missing. Use &quot;Show periods up to&quot; to focus on
              periods that have already passed.
            </p>
          </div>

          <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span>
              <span className="rounded bg-green-100 px-1.5 font-semibold text-green-800">
                4
              </span>{" "}
              Graded (score)
            </span>
            <span>
              <span className="rounded border border-red-300 bg-red-50 px-1.5 font-semibold text-red-600">
                Missing
              </span>{" "}
              Not graded yet
            </span>
            <span>— No advisor assigned</span>
            <span>Off Period disabled</span>
            <span>
              {mode === "viewer"
                ? "You = your team · Adv = Advisor · PO = Project Owner · Click your red Missing to grade that period"
                : "Adv = Advisor team · PO = Project Owner team · Click a Missing to see who still has to grade · Click a project to open it in Projects"}
            </span>
          </div>
        </>
      )}

      {body}

      {showSummary && visibleRows.length > 0 && (
        <p className="text-muted-foreground text-xs">
          Showing {visibleRows.length} of {configuredRows.length} projects
          {hiddenComplete > 0 &&
            missingOnly &&
            ` · ${hiddenComplete} fully graded ${hiddenComplete === 1 ? "is" : "are"} hidden`}
          {mode === "viewer" &&
            " · Click a row or the button to open the grading form for that period"}
        </p>
      )}
    </div>
  );

  return (
    <TooltipProvider>
      {vertical ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <Card className="h-fit lg:sticky lg:top-8">
            <CardContent className="space-y-4 pt-6">
              <h3 className="font-semibold">Filters</h3>
              {filters}
            </CardContent>
          </Card>
          <div className="min-w-0 lg:col-span-3">{content}</div>
        </div>
      ) : (
        content
      )}

      {/* Admin: who graded what, for one project */}
      <Dialog
        open={!!detailRow}
        onOpenChange={(open) => !open && setDetailRow(null)}
      >
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          {detailRow && (
            <>
              <DialogHeader>
                <DialogTitle>{detailRow.project.name}</DialogTitle>
                <DialogDescription>
                  {detailRow.project.studentTeamName ?? "No student team"}
                  {detailRow.project.ownerTeamName &&
                    ` · PO: ${detailRow.project.ownerTeamName}`}
                  {` · ${getSemesterLabel(semester)}`}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                {periods.map((p) => {
                  const cell = detailRow.cells[p.periodNumber];
                  if (!cell) return null;
                  return (
                    <div key={p.periodNumber} className="rounded-lg border p-3">
                      <p className="mb-2 text-sm font-semibold">
                        Period {p.periodNumber}
                        <span className="text-muted-foreground ml-2 font-normal">
                          Week {p.weekStart}–{p.weekEnd}
                        </span>
                      </p>
                      {(["advisor", "owner"] as const).map((side) => (
                        <div
                          key={side}
                          className="flex items-start justify-between gap-3 py-1 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-medium">{SIDE_NAME[side]}</p>
                            <p className="text-muted-foreground text-xs">
                              {cellDetail(cell[side], side)}
                            </p>
                          </div>
                          <CellValue cell={cell[side]} />
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
              <DialogFooter>
                <Button variant="outline" asChild>
                  <Link
                    href={`/admin/projects?search=${encodeURIComponent(detailRow.project.name)}`}
                  >
                    Open in Projects
                    <ExternalLinkIcon className="size-4" />
                  </Link>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
