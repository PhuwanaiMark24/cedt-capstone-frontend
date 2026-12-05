"use client";

import { Label } from "@/components/ui/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/shadcn/select";
import type { Semester } from "@/types/api/v1/biweekly-grading";
import { getProjectsOverviewQueryOptions } from "@/utils/api/functions/query/projects/getProjectsOverview";
import { getVersionsQueryOptions } from "@/utils/api/functions/query/versions/getVersions";
import { getDefaultSemester } from "@/utils/semester";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { GradingStatusMatrix } from "./GradingStatusMatrix";
import { useGradingStatus } from "./useGradingStatus";

/**
 * Admin › Grading › Completeness: which project is missing a grade, for which
 * period, and from whom — for every project of one academic year.
 */
export function AdminGradingCompleteness({
  onOpenSettings,
  search,
}: {
  onOpenSettings?: () => void;
  /** Text from the page's search box (top right) */
  search?: string;
}) {
  const { data: overviewData, isLoading: isOverviewLoading } = useQuery(
    getProjectsOverviewQueryOptions(),
  );
  const { data: versionsData } = useQuery(getVersionsQueryOptions());

  const years = useMemo(() => overviewData?.data?.years ?? [], [overviewData]);
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState<Semester | undefined>();

  useEffect(() => {
    if (!year && years.length > 0) setYear(String(years[0]));
  }, [year, years]);
  useEffect(() => {
    if (!semester && versionsData?.data) {
      setSemester(getDefaultSemester(versionsData.data));
    }
  }, [semester, versionsData]);

  const projects = useMemo(
    () =>
      (overviewData?.data?.projects ?? []).filter(
        (p) => String(p.versionYear) === year,
      ),
    [overviewData, year],
  );

  const status = useGradingStatus({ projects, semester });

  if (!semester) {
    return (
      <div className="text-muted-foreground py-12 text-center text-sm">
        Loading grading status...
      </div>
    );
  }

  return (
    <GradingStatusMatrix
      mode="admin"
      rows={status.rows}
      periods={status.periods}
      isLoading={isOverviewLoading || !year || status.isLoading}
      notConfigured={status.notConfigured}
      semester={semester}
      onSemesterChange={setSemester}
      yearLabel={year}
      onOpenSettings={onOpenSettings}
      externalSearch={search ?? ""}
      extraFilters={
        <div className="space-y-1">
          <Label className="text-xs">Academic year</Label>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      }
    />
  );
}
