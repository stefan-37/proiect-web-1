import { apiGet } from "../api";
import { type Specialization } from "./types";

export function getSpecializations(): Promise<Specialization[]> {
  return apiGet<Specialization[]>("/specializations");
}
