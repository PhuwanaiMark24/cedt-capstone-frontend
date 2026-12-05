import { BackendRoutes } from "@/constants/routes/Backend";
import { axios } from "@/lib/axios";

/**
 * Remove an advisor's decision on a milestone (used by "Undo").
 * The API recalculates the milestone's approval status afterwards.
 */
export const deleteMilestoneFeedback = async ({
  projectId,
  milestoneId,
  feedbackId,
}: {
  projectId: string;
  milestoneId: string;
  feedbackId: string;
}) => {
  const res = await axios.delete(
    BackendRoutes.PROJECT_MILESTONE_FEEDBACK_BY_ID({
      projectId,
      milestoneId,
      feedbackId,
    }),
  );
  return res.data;
};
