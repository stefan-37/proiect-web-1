import { apiGet } from "../api";
import type { School } from "./types";

export type SchoolsParams = {
  city?: string;
  specialization_id?: number;
  mean?: number;
  name?: string;
};

export type SchoolsSearch = SchoolsParams & {
  mean?: number;
};

export function getSchools(filters: SchoolsParams = {}): Promise<School[]> {
  const params = new URLSearchParams();
  if (filters.city) params.set("city", filters.city);
  if (filters.specialization_id)
    params.set("specialization_id", filters.specialization_id.toString());
  if (filters.mean) params.set("mean", filters.mean.toString());
  if (filters.name) params.set("name", filters.name);
  
  const query = params.toString();
  return apiGet<School[]>(query ? `/schools?${query}` : "/schools");
}

export function getCities(): Promise<string[]> {
  return apiGet<string[]>("/schools/cities");
}
