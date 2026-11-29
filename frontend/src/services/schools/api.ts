import { apiGet } from "../api";
import type { PaginatedSchools, School, YearlyMean } from "./types";

export type SchoolsParams = {
  city?: string;
  specialization_id?: number;
  mean?: number;
  name?: string;
};

export function validateSchoolsSearch(
  search: Record<string, unknown>,
): SchoolsParams {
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
    name:
      typeof search.name === "string" && search.name ? search.name : undefined,
  };
}

export function getSchools(
  filters: SchoolsParams = {},
  offset = 0,
  limit = 6,
): Promise<PaginatedSchools> {
  const params = new URLSearchParams();
  if (filters.city) params.set("city", filters.city);
  if (filters.specialization_id)
    params.set("specialization_id", filters.specialization_id.toString());
  if (filters.mean) params.set("mean", filters.mean.toString());
  if (filters.name) params.set("name", filters.name);
  params.set("offset", offset.toString());
  params.set("limit", limit.toString());

  const query = params.toString();
  return apiGet<PaginatedSchools>(query ? `/schools?${query}` : "/schools");
}

export function getCities(): Promise<string[]> {
  return apiGet<string[]>("/schools/cities");
}

export function getSchool(id: number): Promise<School> {
  return apiGet<School>(`/schools/${id}`);
}

export function getYearlyMeans(schoolId: number): Promise<YearlyMean[]> {
  return apiGet<YearlyMean[]>(`/schools/${schoolId}/yearly-means`);
}
