import { useState } from "react";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import Breadcrumbs from "../../../components/Breadcrumbs";
import YearlyMeansChart from "./components/YearlyMeansChart";
import ProgramsComparison from "./components/ProgramsComparison";
import AdviceCards from "./components/AdviceCards";
import { useSchool, useYearlyMean } from "../../../services/schools/hooks";
import { parseMean } from "../../../utils/mean";
import {
  attachYearlyMeans,
  formatMean,
  latestMeanRange,
  toYearRows,
} from "../../../utils/yearlyMeans";
import styles from "./School.module.css";

export default function School() {
  const { schoolId } = useParams({ from: "/schools/$schoolId" });
  const search = useSearch({ from: "/schools/$schoolId" });
  const navigate = useNavigate({ from: "/schools/$schoolId" });
  const id = Number(schoolId);
  const { data: school, isLoading, error } = useSchool(id);
  const {
    data: yearly = [],
    isLoading: yearlyLoading,
    error: yearlyError,
  } = useYearlyMean(id);

  const programs = attachYearlyMeans(school?.programs ?? [], yearly);
  const charted = programs.filter((p) => p.years.length > 0);
  const rows = toYearRows(charted);
  const years = rows.map((r) => r.year);
  const range = latestMeanRange(rows);

  // The student's mean lives in the URL (?mean=), the input keeps a draft.
  const grade = search.mean;
  const [meanText, setMeanText] = useState(grade?.toString() ?? "");
  const meanInvalid = meanText.trim() !== "" && parseMean(meanText) === null;

  const changeMean = (value: string) => {
    setMeanText(value);
    const parsed = parseMean(value);
    if (parsed !== null || value.trim() === "") {
      navigate({
        to: ".",
        search: (prev) => ({ ...prev, mean: parsed ?? undefined }),
        replace: true,
      });
    }
  };

  return (
    <main className={styles.page}>
      <Breadcrumbs
        items={[
          { label: "Acasă", to: "/" },
          {
            label: "Licee",
            to: "/schools",
            search: grade ? { mean: grade } : {},
          },
          { label: school?.name ?? "Se încarcă..." },
        ]}
      />
      <section className={`card ${styles.header}`}>
        {isLoading && <p className={styles.status}>Loading...</p>}
        {error && (
          <p role="alert" className={styles.status}>
            Error: {error.message}
          </p>
        )}
        {school && (
          <div className={styles.headInfo}>
            <title>{`${school.name}, ${school.city} | Liceul Meu`}</title>
            <div className={styles.tags}>
              <span className={styles.tag}>{school.city}</span>
            </div>
            <h1 className={styles.title}>{school.name}</h1>
          </div>
        )}
        {school && range && (
          <dl className={styles.stats}>
            <div className={styles.stat}>
              <dt>Medii de intrare {range.year}</dt>
              <dd>
                {range.lo === range.hi
                  ? formatMean(range.hi)
                  : `${formatMean(range.lo)}–${formatMean(range.hi)}`}
              </dd>
            </div>
          </dl>
        )}
      </section>

      <section aria-labelledby="ev-t" className={`card ${styles.chartCard}`}>
        <div className={styles.chartHead}>
          <div>
            <h2 id="ev-t" className={styles.sectionTitle}>
              Cum s-a schimbat media de intrare
            </h2>
            <p className={styles.subtitle}>
              Media elevilor admiși la fiecare specializare, pe ani.
            </p>
          </div>
          <div className={styles.compare}>
            <label htmlFor="m2" className={styles.compareLabel}>
              Compară cu media ta
            </label>
            <input
              id="m2"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="ex. 8,75"
              className={`input ${styles.compareInput}`}
              value={meanText}
              aria-invalid={meanInvalid}
              aria-describedby={meanInvalid ? "m2-err" : undefined}
              onChange={(e) => changeMean(e.target.value)}
            />
          </div>
          {meanInvalid && (
            <span id="m2-err" role="alert" className={styles.error}>
              Scrie o medie între 1 și 10.
            </span>
          )}
        </div>
        {yearlyLoading && <p className={styles.status}>Loading...</p>}
        {yearlyError && (
          <p role="alert" className={styles.status}>
            Error: {yearlyError.message}
          </p>
        )}
        {rows.length > 0 && (
          <YearlyMeansChart programs={charted} rows={rows} grade={grade} />
        )}
      </section>

      <ProgramsComparison programs={programs} years={years} grade={grade} />

      <AdviceCards />
    </main>
  );
}
