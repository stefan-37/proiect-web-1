import { type Program } from "../programs/types.ts";

export type School = {
  school_id: number;
  name: string;
  city: string;
  programs: Program[];
};

export type PaginatedSchools = {
  items: School[];
  total: number;
  next_offset: number | null;
};

export type YearlyMean = {
  school_id: number;
  program_id: number;
  name: string;
  year: number;
  mean: number;
};
