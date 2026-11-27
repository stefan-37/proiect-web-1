import { useQuery } from "@tanstack/react-query";
import { getCities, getSchools, type SchoolsParams } from "./api";

export const QueryKeys = {
  schools: (filters: SchoolsParams = {}) => ["school", filters] as const,
  cities: ["city"] as const,
};

export function useSchools(filters: SchoolsParams = {}) {
  return useQuery({
    queryKey: QueryKeys.schools(filters),
    queryFn: () => getSchools(filters),
  });
}

export function useCities() {
  return useQuery({
    queryKey: QueryKeys.cities,
    queryFn: getCities,
  });
}
