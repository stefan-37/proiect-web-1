import { apiGet } from "../api";
import type { School } from "./types";

export type SchoolsParams = {
  city?: string;
  specialization_id?: number;
};

export type SchoolsSearch = SchoolsParams & {
  mean?: number;
};

export function validateSchoolsSearch(
  search: Record<string, unknown>,
): SchoolsSearch {
  const mean = Number(search.mean);
  const specId = Number(search.specialization_id);
  return {
    city:
      typeof search.city === "string" && search.city ? search.city : undefined,
    specialization_id:
      search.specialization_id && !Number.isNaN(specId) ? specId : undefined,
    mean:
      search.mean && !Number.isNaN(mean) && mean >= 1 && mean <= 10
        ? mean
        : undefined,
  };
}

export function getSchools(filters: SchoolsParams = {}): Promise<School[]> {
  const params = new URLSearchParams();
  if (filters.city) params.set("city", filters.city);
  if (filters.specialization_id)
    params.set("specialization_id", filters.specialization_id.toString());

  const query = params.toString();
  return apiGet<School[]>(query ? `/schools?${query}` : "/schools");
}

export function getCities(): Promise<string[]> {
  return apiGet<string[]>("/schools/cities");
}
