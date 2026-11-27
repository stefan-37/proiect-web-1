import { createFileRoute } from "@tanstack/react-router";
import Schools from "../../features/schools/Schools";

export const Route = createFileRoute("/schools/")({
  component: Schools,
});
