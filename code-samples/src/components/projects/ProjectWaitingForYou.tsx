"use client";

import { MilestoneProgressCards } from "@/components/projects/MilestoneProgressCards";
import { Badge } from "@/components/ui/shadcn/badge";
import { Button } from "@/components/ui/shadcn/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card";
import { Textarea } from "@/components/ui/shadcn/textarea";
import { BackendRouteTargets } from "@/constants/routes/Backend";
import type { Semester } from "@/types/api/v1/biweekly-grading";
import { createMilestoneFeedback } from "@/utils/api/functions/mutate/milestones/createMilestoneFeedback";
import { createMilestoneUpdateComment } from "@/utils/api/functions/mutate/milestones/createMilestoneUpdateComment";
import { deleteMilestoneFeedback } from "@/utils/api/functions/mutate/milestones/deleteMilestoneFeedback";
import { getProjectBiWeeklyGradingQueryOptions } from "@/utils/api/functions/query/biweekly-grading";
import { getMilestoneFeedbackQueryOptions } from "@/utils/api/functions/query/milestones/getMilestoneFeedback";
import { getProjectReviewersQueryOptions } from "@/utils/api/functions/query/projects/getProjectReviewers";
import { getVersionsQueryOptions } from "@/utils/api/functions/query/versions/getVersions";
import { getDefaultSemester } from "@/utils/semester";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { differenceInDays, format, formatDistanceToNow } from "date-fns";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  CheckIcon,
  FileTextIcon,
  MessageSquareIcon,
  StarIcon,
} from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

interface UpdateComment {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
}

interface UpdateWithComments extends MilestoneUpdate {
  comments?: Array<UpdateComment>;
}

interface ProjectWaitingForYouProps {
  projectId: string;
  project: {
    description: string;
    weightedCompletion?: number;
    lastMilestoneUpdate?: string;
    ownByTeam?: { name: string } | null;
    team?: { name: string } | null;
    tags?: Array<{ id: string; name: string }>;
  };
  milestones: Array<Milestone>;
  isReviewer: boolean;
  isProjectOwner: boolean;
  isArchived: boolean;
  /** Switch to the Bi-Weekly Grading tab with this period's form open */
  onGradePeriod: (periodNumber: number, semester: Semester) => void;
}

function StatBox({
  value,
  label,
  tone = "default",
}: {
  value: string | number;
  label: string;
  tone?: "default" | "red" | "amber";
}) {
  const toneClass =
    tone === "red"
      ? "border-red-200 bg-red-50 text-red-700"
      : tone === "amber"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : "bg-card";
  return (
    <div className={`rounded-lg border p-4 ${toneClass}`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm opacity-80">{label}</div>
    </div>
  );
}

/** One weekly update the user hasn't commented on, with an inline comment box */
function UpdateToComment({
  projectId,
  milestone,
  update,
  disabled,
}: {
  projectId: string;
  milestone: Milestone;
  update: UpdateWithComments;
  disabled: boolean;
}) {
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await createMilestoneUpdateComment({
        projectId,
        milestoneId: milestone.id,
        updateId: update.id,
        title: `Week ${update.week} comment`,
        content: text.trim(),
      });
      setSent(text.trim());
      setText("");
      toast.success("Comment sent to the team");
      queryClient.invalidateQueries({
        queryKey: ["milestone-update-comments", projectId, milestone.id],
      });
    } catch (error) {
      console.error("Failed to send comment:", error);
      toast.error("Failed to send comment. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Week {update.week}</Badge>
            {sent && (
              <Badge className="border-green-200 bg-green-50 text-green-700">
                <CheckIcon className="size-3" /> Commented
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1 text-xs">
            {format(new Date(update.createdAt), "MMM d")} · {milestone.name}
          </p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/projects/${projectId}/milestones/${milestone.id}`}>
            Open milestone
            <ArrowRightIcon className="size-4" />
          </Link>
        </Button>
      </div>
      <div>
        <p className="font-medium break-words">{update.title}</p>
        <p className="text-muted-foreground text-sm break-words whitespace-pre-line">
          {update.content}
        </p>
      </div>
      {sent ? (
        <div className="bg-muted rounded-md p-3 text-sm">
          <p className="text-muted-foreground mb-1 text-xs">You · just now</p>
          <p className="break-words whitespace-pre-line">{sent}</p>
        </div>
      ) : (
        !disabled && (
          <div className="space-y-2">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a comment to the team…"
              className="min-h-20"
            />
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={send}
                disabled={sending || !text.trim()}
              >
                {sending ? "Sending..." : "Send comment"}
              </Button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

/** A milestone waiting for this advisor's decision */
function MilestoneToApprove({
  projectId,
  milestone,
  disabled,
  onDone,
}: {
  projectId: string;
  milestone: Milestone;
  disabled: boolean;
  onDone: () => void;
}) {
  const [note, setNote] = useState("");
  const [askingChanges, setAskingChanges] = useState(false);
  const [busy, setBusy] = useState(false);
  const daysOverdue = differenceInDays(new Date(), new Date(milestone.dueDate));

  const decide = async (decision: "APPROVE" | "REQUEST_CHANGES") => {
    // Same rule as the milestone page: say what to change (10+ characters)
    if (decision === "REQUEST_CHANGES" && note.trim().length < 10) {
      if (askingChanges && note.trim()) {
        toast.error(
          "Please write what the team should change (at least 10 characters).",
        );
      }
      setAskingChanges(true);
      return;
    }
    setBusy(true);
    try {
      const res = await createMilestoneFeedback({
        projectId,
        milestoneId: milestone.id,
        approvalDecision: decision,
        comment: note.trim() || "Approved",
      });
      const feedbackId = res.data?.id;
      toast.success(
        decision === "APPROVE"
          ? `${milestone.name} approved`
          : `Changes requested for ${milestone.name}`,
        feedbackId
          ? {
              // Undo in case of a mis-click: removes the decision again
              action: {
                label: "Undo",
                onClick: async () => {
                  try {
                    await deleteMilestoneFeedback({
                      projectId,
                      milestoneId: milestone.id,
                      feedbackId,
                    });
                    toast.success("Decision undone");
                    onDone();
                  } catch {
                    toast.error(
                      "Couldn't undo. Please change it on the milestone page.",
                    );
                  }
                },
              },
            }
          : undefined,
      );
      onDone();
    } catch (error) {
      console.error("Failed to submit decision:", error);
      toast.error("Failed to submit your decision. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/projects/${projectId}/milestones/${milestone.id}`}
            className="font-medium break-words hover:underline"
          >
            {milestone.name}
          </Link>
          <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span>Due {format(new Date(milestone.dueDate), "MMM d")}</span>
            {milestone.status !== "COMPLETED" && daysOverdue > 0 && (
              <Badge variant="destructive" className="text-xs">
                {daysOverdue}d overdue
              </Badge>
            )}
            <Badge
              variant="outline"
              className="border-amber-200 bg-amber-50 text-xs text-amber-800"
            >
              Waiting for your approval
            </Badge>
          </div>
        </div>
        {!disabled && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => decide("REQUEST_CHANGES")}
            >
              Request changes
            </Button>
            <Button size="sm" disabled={busy} onClick={() => decide("APPROVE")}>
              Approve
            </Button>
          </div>
        )}
      </div>
      {askingChanges && !disabled && (
        <div className="space-y-2">
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What should the team change? (at least 10 characters)"
            className="min-h-20"
            autoFocus
          />
          <p className="text-muted-foreground text-xs">
            Add your note, then press Request changes again.
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Overview tab for advisors and project owners: what is waiting for *you* on
 * this project (weekly updates to comment on, milestones to approve, the next
 * bi-weekly grade). Doesn't repeat the milestone list from the Milestones tab.
 */
export function ProjectWaitingForYou({
  projectId,
  project,
  milestones,
  isReviewer,
  isProjectOwner,
  isArchived,
  onGradePeriod,
}: ProjectWaitingForYouProps) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const userId = session?.user?.id;

  const { data: reviewersData } = useQuery(
    getProjectReviewersQueryOptions({ projectId }),
  );
  const advisorNames = (reviewersData?.data ?? []).map(
    (r) => r.reviewerTeam?.name,
  );

  // Next grade the user still has to give
  const { data: versionsData } = useQuery(getVersionsQueryOptions());
  const semester = versionsData?.data
    ? getDefaultSemester(versionsData.data)
    : undefined;
  const { data: gradingData } = useQuery({
    ...getProjectBiWeeklyGradingQueryOptions({ projectId, semester }),
    enabled: !!semester,
  });
  const nextGrade = (gradingData?.data?.gradingPeriods ?? []).find(
    (p) =>
      p.isEnabled &&
      (isReviewer ? !p.reviewerGrade : isProjectOwner && !p.projectOwnerGrade),
  );
  const otherSideGraded = nextGrade
    ? isReviewer
      ? !!nextGrade.projectOwnerGrade
      : !!nextGrade.reviewerGrade
    : false;

  // Weekly updates without a comment from me (newest first)
  const updatesToComment = milestones
    .flatMap((milestone) =>
      ((milestone.updates ?? []) as Array<UpdateWithComments>).map(
        (update) => ({ milestone, update }),
      ),
    )
    .filter(
      ({ update }) =>
        !!userId && !(update.comments ?? []).some((c) => c.userId === userId),
    )
    .sort(
      (a, b) => Date.parse(b.update.createdAt) - Date.parse(a.update.createdAt),
    );

  // Pending milestones this advisor hasn't decided on yet
  const pendingMilestones = isReviewer
    ? milestones.filter((m) => m.approvalStatus === "PENDING")
    : [];
  const myFeedbackQueries = useQueries({
    queries: pendingMilestones.map((m) => ({
      ...getMilestoneFeedbackQueryOptions({
        projectId,
        milestoneId: m.id,
        userId,
      }),
      enabled: !!userId,
    })),
  });
  const milestonesToApprove = pendingMilestones.filter((_, index) => {
    const query = myFeedbackQueries[index];
    return query?.isSuccess && (query.data?.data?.feedbacks ?? []).length === 0;
  });

  const now = new Date();
  const overdueCount = milestones.filter(
    (m) => m.status !== "COMPLETED" && new Date(m.dueDate) < now,
  ).length;

  const refreshAfterDecision = () => {
    queryClient.invalidateQueries({
      queryKey: [BackendRouteTargets.PROJECT_MILESTONE_FEEDBACK, projectId],
    });
    queryClient.invalidateQueries({
      queryKey: [BackendRouteTargets.PROJECT_MILESTONES, projectId],
    });
  };

  const nothingOnTheLeft =
    updatesToComment.length === 0 && milestonesToApprove.length === 0;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatBox
          value={`${Math.round(project.weightedCompletion ?? 0)}%`}
          label="Overall progress"
        />
        <StatBox
          value={overdueCount}
          label="Overdue milestones"
          tone={overdueCount > 0 ? "red" : "default"}
        />
        {isReviewer ? (
          <StatBox
            value={milestonesToApprove.length}
            label="Waiting your approval"
            tone={milestonesToApprove.length > 0 ? "amber" : "default"}
          />
        ) : (
          <StatBox
            value={nextGrade ? `Period ${nextGrade.periodNumber}` : "—"}
            label="Bi-weekly grading due"
            tone={nextGrade ? "amber" : "default"}
          />
        )}
        <StatBox
          value={updatesToComment.length}
          label="Updates without your comment"
          tone={updatesToComment.length > 0 ? "amber" : "default"}
        />
      </div>

      <MilestoneProgressCards projectId={projectId} milestones={milestones} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {nothingOnTheLeft && (
            <Card>
              <CardContent className="py-10 text-center">
                <CheckCircle2Icon className="mx-auto mb-3 size-8 text-green-600" />
                <p className="font-semibold">
                  {milestones.length === 0
                    ? "No milestones yet"
                    : "You're all caught up"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {milestones.length === 0
                    ? "The team hasn't created any milestones, so there are no weekly updates to comment on yet."
                    : `You've commented on every weekly update${isReviewer ? " and decided on every milestone" : ""}.`}
                  {nextGrade && " The next bi-weekly grade is on the right."}
                </p>
              </CardContent>
            </Card>
          )}

          {updatesToComment.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageSquareIcon className="size-4" />
                  Weekly updates without your comment
                  <Badge variant="secondary">{updatesToComment.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {updatesToComment.map(({ milestone, update }) => (
                  <UpdateToComment
                    key={update.id}
                    projectId={projectId}
                    milestone={milestone}
                    update={update}
                    disabled={isArchived}
                  />
                ))}
              </CardContent>
            </Card>
          )}

          {milestonesToApprove.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle2Icon className="size-4" />
                  Milestones waiting for your approval
                  <Badge variant="secondary">
                    {milestonesToApprove.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {milestonesToApprove.map((milestone) => (
                  <MilestoneToApprove
                    key={milestone.id}
                    projectId={projectId}
                    milestone={milestone}
                    disabled={isArchived}
                    onDone={refreshAfterDecision}
                  />
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          {nextGrade && semester && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <StarIcon className="size-4" />
                  Bi-weekly grading
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-medium">
                    Period {nextGrade.periodNumber} · {nextGrade.weekRange}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {otherSideGraded
                      ? `${isReviewer ? "Project owner" : "Advisor"} has graded · waiting for your score`
                      : "Waiting for your score"}
                  </p>
                </div>
                {!isArchived && (
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() =>
                      onGradePeriod(nextGrade.periodNumber, semester)
                    }
                  >
                    Grade period {nextGrade.periodNumber}
                    <ArrowRightIcon className="size-4" />
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileTextIcon className="size-4" />
                Project info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Student team</p>
                <p className="font-medium">
                  {project.team?.name ?? "Not assigned yet"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Project owner</p>
                <p className="font-medium">{project.ownByTeam?.name ?? "—"}</p>
              </div>
              {isProjectOwner && (
                <div>
                  <p className="text-muted-foreground text-xs">Advisor</p>
                  <p className="font-medium">
                    {advisorNames.length > 0 ? advisorNames.join(", ") : "—"}
                  </p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground text-xs">Last update</p>
                <p className="font-medium">
                  {project.lastMilestoneUpdate
                    ? formatDistanceToNow(
                        new Date(project.lastMilestoneUpdate),
                        { addSuffix: true },
                      )
                    : "Never"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Description</p>
                <p className="text-muted-foreground leading-relaxed break-words">
                  {project.description}
                </p>
              </div>
              {project.tags && project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {project.tags.map((tag) => (
                    <Badge key={tag.id} variant="outline" className="text-xs">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
