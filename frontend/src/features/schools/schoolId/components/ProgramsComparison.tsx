import { useSpecializations } from "../../../../services/specializations/hooks";
import {
  compareToGrade,
  formatMean,
  programLabel,
  type Fit,
  type ProgramWithYears,
} from "../../../../utils/yearlyMeans";
import styles from "./ProgramsComparison.module.css";

const FIT: Record<Fit, { text: string; icon: string }> = {
  good: { text: "Șanse bune", icon: "M5 12l4 4 10-10" },
  edge: { text: "La limită", icon: "M5 9h14M5 15h14" },
  hard: { text: "Greu", icon: "M12 5v14M6 13l6 6 6-6" },
};

function FitBadge({ fit, diff }: { fit: Fit; diff: number }) {
  return (
    <span className={`badge badge--${fit} ${styles.badge}`}>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={FIT[fit].icon}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {FIT[fit].text}{" "}
      <span className={styles.diff}>
        {(diff >= 0 ? "+" : "−") + formatMean(Math.abs(diff))}
      </span>
    </span>
  );
}

type ProgramsComparisonProps = {
  programs: ProgramWithYears[];
  years: number[];
  grade?: number;
};

export default function ProgramsComparison({
  programs,
  years,
  grade,
}: ProgramsComparisonProps) {
  const { data: specializations = [] } = useSpecializations();
  const profiles = new Map(
    specializations.map((s) => [s.specialization_id, s.name]),
  );
  const latestYear = years.at(-1);

  const items = programs.map((p) => {
    const first = p.years.at(0);
    const last = p.years.at(-1);
    return {
      program: p,
      label: programLabel(p, programs),
      byYear: new Map(p.years.map((y) => [y.year, y.mean])),
      first,
      last,
      profile: profiles.get(p.specialization_id),
      fit:
        grade !== undefined && last ? compareToGrade(grade, last.mean) : null,
    };
  });

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="spec-t">
      <h2 id="spec-t" className={styles.title}>
        Specializări și mediile de intrare
      </h2>

      {/* wide screens: table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Specializare</th>
              {years.map((y) => (
                <th scope="col" key={y}>
                  {y}
                </th>
              ))}
              <th scope="col">Tu</th>
            </tr>
          </thead>
          <tbody>
            {items.map(({ program, label, byYear, profile, fit }) => (
              <tr key={program.program_id}>
                <th scope="row">
                  <div className={styles.spec}>{label}</div>
                  {profile && (
                    <div className={styles.sub}>
                      Profil {profile.toLowerCase()}
                    </div>
                  )}
                </th>
                {years.map((y) => {
                  const v = byYear.get(y);
                  return (
                    <td
                      key={y}
                      className={y === latestYear ? styles.latest : styles.past}
                    >
                      {v === undefined ? "–" : formatMean(v)}
                    </td>
                  );
                })}
                <td>
                  {fit ? (
                    <FitBadge {...fit} />
                  ) : (
                    <span className={styles.none}>–</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* phones: one card per program */}
      <ul className={styles.cards}>
        {items.map(({ program, label, first, last, profile, fit }) => (
          <li key={program.program_id} className={styles.card}>
            <div>
              <div className={styles.cardName}>{label}</div>
              {profile && (
                <div className={styles.sub}>Profil {profile.toLowerCase()}</div>
              )}
            </div>
            <div className={styles.cardRow}>
              {last ? (
                <span className={styles.cardYears}>
                  {last.year} <strong>{formatMean(last.mean)}</strong>
                  {first && first.year !== last.year && (
                    <>
                      {" "}
                      · {first.year} {formatMean(first.mean)}
                    </>
                  )}
                </span>
              ) : (
                <span className={styles.none}>Fără date</span>
              )}
              {fit && <FitBadge {...fit} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
