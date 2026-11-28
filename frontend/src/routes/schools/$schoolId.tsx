import { createFileRoute } from "@tanstack/react-router";
import School from "../../features/schools/schoolId/School";

export type SchoolSearch = { mean?: number };

export const Route = createFileRoute("/schools/$schoolId")({
  validateSearch: (search: Record<string, unknown>): SchoolSearch => {
    const mean = Number(search.mean);
    return { mean: search.mean && mean >= 1 && mean <= 10 ? mean : undefined };
  },
  component: School,
});
