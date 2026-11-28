import { createFileRoute } from "@tanstack/react-router";
import School from "../../features/schools/schoolId/School";
import {
  schoolQueryOptions,
  yearlyMeanQueryOptions,
} from "../../services/schools/hooks";

export type SchoolSearch = { mean?: number };

export const Route = createFileRoute("/schools/$schoolId")({
  validateSearch: (search: Record<string, unknown>): SchoolSearch => {
    const mean = Number(search.mean);
    return { mean: search.mean && mean >= 1 && mean <= 10 ? mean : undefined };
  },
  component: School,
  loader: ({ context: { queryClient }, params }) => {
    const id = Number(params.schoolId);
    if (!Number.isInteger(id) || id <= 0) return;
    void queryClient.query(schoolQueryOptions(id)).catch(() => {});
    void queryClient.query(yearlyMeanQueryOptions(id)).catch(() => {});
  },
});
