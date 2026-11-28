import { type Program } from "../programs/types.ts";

export type School = {
  school_id: number;
  name: string;
  city: string;
  programs: Program[];
};

export type YearlyMean = {
  school_id: number;
  program_id: number;
  name: string;
  year: number;
  mean: number;
};
