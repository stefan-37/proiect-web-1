import { queryOptions, useQuery } from "@tanstack/react-query";
import { getCities, getSchools, type SchoolsParams } from "./api";

export const QueryKeys = {
  schools: (filters: SchoolsParams = {}) => ["school", filters] as const,
  cities: ["city"] as const,
};

export function schoolsQueryOptions(filters: SchoolsParams = {}) {
     return queryOptions({
       queryKey: QueryKeys.schools(filters),
       queryFn: () => getSchools(filters),
	staleTime: 1000 * 30,
     });
   }

export function useSchools(filters: SchoolsParams = {}) {
  return useQuery(schoolsQueryOptions(filters));
}

export function useCities() {
  return useQuery({
    queryKey: QueryKeys.cities,
    queryFn: getCities,
  });
}
