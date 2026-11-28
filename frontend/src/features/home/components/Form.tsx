import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useCities } from "../../../services/schools/hooks";
import { useSpecializations } from "../../../services/specializations/hooks";
import styles from "./Form.module.css";

function parseGrade(value: string): number | null {
  const n = Number(value.trim().replace(",", "."));
  if (!value.trim() || Number.isNaN(n) || n < 1 || n > 10) return null;
  return n;
}

export default function Form() {
  const {
    data: specializations = [],
    isLoading: isLoadingSpecialization,
    error: errorSpecializations,
  } = useSpecializations();
  const {
    data: cities = [],
    isLoading: isLoadingCities,
    error: errorCities,
  } = useCities();

  const [grade, setGrade] = useState("");
  const [unknownGrade, setUnknownGrade] = useState(false);
  const [gradeInvalid, setGradeInvalid] = useState(false);
  const [city, setCity] = useState("");
  const [specializationId, setSpecializationId] = useState<number | null>(
    null,
  );

  const selectedSpecialization = specializations.find(
    (s) => s.specialization_id === specializationId,
  );

  const navigate = useNavigate();
  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    if (!unknownGrade && grade.trim() && parseGrade(grade) === null) {
      setGradeInvalid(true);
      return;
    }
    navigate({
      to: "/schools",
      search: {
        city: city || undefined,
        specialization_id: specializationId ?? undefined,
      },
    });
  }

  return (
    <form
      aria-label="Caută licee"
      className={`card ${styles.form}`}
      onSubmit={handleSubmit}
    >
      {(isLoadingSpecialization || isLoadingCities) && (
        <p className={styles.hint}>Se încarcă...</p>
      )}
      {(errorSpecializations || errorCities) && (
        <p role="alert" className={styles.error}>
          {errorSpecializations?.message ?? errorCities?.message}
        </p>
      )}

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="media" className={styles.label}>
            Media ta
          </label>
          <input
            id="media"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="ex. 8,75"
            className={`input ${styles.control} ${styles.grade}`}
            value={grade}
            disabled={unknownGrade}
            aria-invalid={gradeInvalid}
            aria-describedby={gradeInvalid ? "media-err" : undefined}
            onChange={(e) => {
              setGrade(e.target.value);
              setGradeInvalid(false);
            }}
          />
          {gradeInvalid && (
            <span id="media-err" role="alert" className={styles.error}>
              Scrie o medie între 1 și 10.
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="oras" className={styles.label}>
            Orașul
          </label>
          <select
            id="oras"
            className={`input ${styles.control}`}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">Toate orașele</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={unknownGrade}
            onChange={(e) => {
              setUnknownGrade(e.target.checked);
              setGradeInvalid(false);
            }}
          />
          Încă nu știu media
        </label>

        {unknownGrade && (
          <p className={styles.notice}>
            Poți vedea toate liceele acum. După simulare, scrie nota de acolo.
          </p>
        )}
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Ce îți place?</legend>
        <div className={styles.chips}>
          <button
            type="button"
            className="toggle"
            aria-pressed={specializationId === null}
            onClick={() => setSpecializationId(null)}
          >
            Toate
          </button>
          {specializations.map((s) => (
            <button
              key={s.specialization_id}
              type="button"
              className="toggle"
              aria-pressed={s.specialization_id === specializationId}
              onClick={() =>
                setSpecializationId((prev) =>
                  prev === s.specialization_id ? null : s.specialization_id,
                )
              }
            >
              {s.name}
            </button>
          ))}
        </div>
        {selectedSpecialization?.description && (
          <p className={styles.hint}>{selectedSpecialization.description}</p>
        )}
      </fieldset>

      <button type="submit" className={`btn btn--primary ${styles.submit}`}>
        Vezi liceele
        <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
      </button>
    </form>
  );
}
