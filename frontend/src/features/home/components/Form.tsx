import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import CitySelect from "../../../components/CitySelect";
import MeanInput from "../../../components/MeanInput";
import SpecializationChips from "../../../components/SpecializationChips";
import { parseMean } from "../../../utils/mean";
import styles from "./Form.module.css";

export default function Form() {
  const [grade, setGrade] = useState("");
  const [unknownGrade, setUnknownGrade] = useState(false);
  const [gradeInvalid, setGradeInvalid] = useState(false);
  const [city, setCity] = useState("");
  const [specializationId, setSpecializationId] = useState<number | null>(
    null,
  );

  const navigate = useNavigate();
  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    const parsedMean = unknownGrade ? null : parseMean(grade);
    if (!unknownGrade && grade.trim() && parsedMean === null) {
      setGradeInvalid(true);
      return;
    }
    navigate({
      to: "/schools",
      search: {
        city: city || undefined,
        specialization_id: specializationId ?? undefined,
        mean: parsedMean ?? undefined,
      },
    });
  }

  return (
    <form
      aria-label="Caută licee"
      className={`card ${styles.form}`}
      onSubmit={handleSubmit}
    >
      <div className={styles.row}>
        <div className={styles.field}>
          <MeanInput
            id="media"
            value={grade}
            disabled={unknownGrade}
            invalid={gradeInvalid}
            onChange={(value) => {
              setGrade(value);
              setGradeInvalid(false);
            }}
          />
        </div>

        <div className={styles.field}>
          <CitySelect id="oras" value={city} onChange={setCity} />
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
          <SpecializationChips
            value={specializationId}
            onChange={setSpecializationId}
            showDescription
          />
        </div>
      </fieldset>

      <button type="submit" className={`btn btn--primary ${styles.submit}`}>
        Vezi liceele
        <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
      </button>
    </form>
  );
}
