import { type Program } from "../programs/types.ts";

export type School = {
  school_id: number;
  name: string;
  city: string;
  programs: Program[];
};
