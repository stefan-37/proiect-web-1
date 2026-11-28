import { createFileRoute } from "@tanstack/react-router";
import Schools from "../../features/schools/Schools";
import { validateSchoolsSearch } from "../../services/schools/api";
import { schoolsQueryOptions } from "../../services/schools/hooks";

export const Route = createFileRoute("/schools/")({
  validateSearch: validateSchoolsSearch,
  loaderDeps: ({ search }) => ({ city: search.city }),
  loader: ({ context: { queryClient }, deps }) =>
    void queryClient.query(schoolsQueryOptions(deps)).catch(() => {}),
  component: Schools,
});
