import { useQuery } from "@tanstack/react-query";
import { getSpecializations } from "./api";

export const QueryKeys = {
  specializations: ["specialization"],
};

export function useSpecializations() {
  return useQuery({
    queryKey: QueryKeys.specializations,
    queryFn: getSpecializations,
  });
}
