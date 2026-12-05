import type { Program } from "../services/programs/types";
import type { YearlyMean } from "../services/schools/types";

export type YearMean = { year: number; mean: number };
export type ProgramWithYears = Program & { years: YearMean[] };
/** One row per year: { year, p_<programId>: mean, ... } */
export type YearRow = Record<string, number>;

export const seriesKey = (programId: number) => `p_${programId}`;

const normalizeLanguage = (lang: string) =>
  lang
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/** Display name for a program, adding teaching language when duplicated or non-Romanian. */
export function programLabel(
  program: Pick<Program, "name" | "teaching_language">,
  siblings: Pick<Program, "name">[],
): string {
  const duplicate = siblings.filter((s) => s.name === program.name).length > 1;
  if (duplicate || normalizeLanguage(program.teaching_language) !== "romana") {
    return `${program.name} (${program.teaching_language})`;
  }
  return program.name;
}

export const formatMean = (n: number) =>
  n.toLocaleString("ro-RO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/** Smallest and biggest program mean in the latest year, or null without data. */
export function latestMeanRange(rows: YearRow[]) {
  const latest = rows.at(-1);
  if (!latest) return null;
  const means = Object.entries(latest)
    .filter(([key]) => key !== "year")
    .map(([, mean]) => mean);
  if (means.length === 0) return null;
  return { year: latest.year, lo: Math.min(...means), hi: Math.max(...means) };
}

export type Fit = "good" | "edge" | "hard";

/** Compare the student's mean with a program's entry mean (±0,15 counts as "edge"). */
export function compareToGrade(grade: number, entryMean: number) {
  const diff = Math.round((grade - entryMean) * 100) / 100;
  const fit: Fit = diff >= 0.15 ? "good" : diff >= -0.15 ? "edge" : "hard";
  return { fit, diff };
}

/** Attach each program's yearly means (sorted by year) to the program. */
export function attachYearlyMeans(
  programs: Program[],
  yearly: YearlyMean[],
): ProgramWithYears[] {
  const byProgram = new Map<number, YearMean[]>();
  for (const r of yearly) {
    const list = byProgram.get(r.program_id) ?? [];
    list.push({ year: r.year, mean: r.mean });
    byProgram.set(r.program_id, list);
  }
  return programs.map((p) => ({
    ...p,
    years: (byProgram.get(p.program_id) ?? []).sort((a, b) => a.year - b.year),
  }));
}

/** Pivot programs into per-year rows so every program can be compared within a year. */
export function toYearRows(programs: ProgramWithYears[]): YearRow[] {
  const byYear = new Map<number, YearRow>();
  for (const p of programs) {
    for (const { year, mean } of p.years) {
      const row = byYear.get(year) ?? { year };
      row[seriesKey(p.program_id)] = Number(mean.toFixed(2));
      byYear.set(year, row);
    }
  }
  return Array.from(byYear.values()).sort((a, b) => a.year - b.year);
}
