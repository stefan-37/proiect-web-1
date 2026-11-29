import { createFileRoute } from "@tanstack/react-router";
import Schools from "../../features/schools/index/Schools";
import { validateSchoolsSearch } from "../../services/schools/api";
import { schoolsQueryOptions } from "../../services/schools/hooks";

export const Route = createFileRoute("/schools/")({
  validateSearch: validateSchoolsSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) =>
    void queryClient.infiniteQuery(schoolsQueryOptions(deps)).catch(() => {}),
  component: Schools,
});
