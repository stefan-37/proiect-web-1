import { createFileRoute } from "@tanstack/react-router";
import Schools from "../../features/schools/Schools";
import { schoolsQueryOptions } from "../../services/schools/hooks";

export const Route = createFileRoute("/schools/")({
  component: Schools,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) =>
    void queryClient.query(schoolsQueryOptions(deps)).catch(() => {}),
});
