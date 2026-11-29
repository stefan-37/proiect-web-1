import { infiniteQueryOptions, queryOptions, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  getCities,
  getSchool,
  getSchools,
  getYearlyMeans,
  type SchoolsParams,
} from "./api";

export const QueryKeys = {
  schools: (filters: SchoolsParams = {}) => ["school", filters] as const,
  cities: ["city"] as const,
  yearlyMean: ["yearlyMean"] as const,
  school: (schoolId: number) => ["school", schoolId] as const,
};

export function yearlyMeanQueryOptions(schoolId: number) {
  return queryOptions({
    queryKey: [...QueryKeys.yearlyMean, schoolId],
    queryFn: () => getYearlyMeans(schoolId),
    staleTime: 1000 * 30,
  });
}

export function schoolsQueryOptions(filters: SchoolsParams = {}) {
  return infiniteQueryOptions({
    queryKey: QueryKeys.schools(filters),
    queryFn: ({ pageParam }) => getSchools(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.next_offset ?? undefined,
    staleTime: 1000 * 30,
  });
}

export function schoolQueryOptions(schoolId: number) {
  return queryOptions({
    queryKey: QueryKeys.school(schoolId),
    queryFn: () => getSchool(schoolId),
    staleTime: 1000 * 30,
  });
}

export function useSchools(filters: SchoolsParams = {}) {
  return useInfiniteQuery(schoolsQueryOptions(filters));
}

export function useCities() {
  return useQuery({
    queryKey: QueryKeys.cities,
    queryFn: getCities,
  });
}

export function useYearlyMean(schoolId: number) {
  return useQuery(yearlyMeanQueryOptions(schoolId));
}

export function useSchool(schoolId: number) {
  return useQuery(schoolQueryOptions(schoolId));
}
