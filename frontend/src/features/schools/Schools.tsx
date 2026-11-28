import { useSearch } from "@tanstack/react-router";
import { useSchools } from "../../services/schools/hooks";
import SchoolCard from "./SchoolCard";
import styles from "./Schools.module.css";
import SpecializationChips from "../../components/SpecializationChips";
import { useState } from "react";

export default function Schools() {
  const filter = useSearch({ from: "/schools/" });
  const { data, isLoading, error } = useSchools(filter);
  const [specializationId, setSpecializationId] = useState<number | null>(null);

  return (
    <div className={styles.page}>
      {isLoading && <p>Loading..s.</p>}
      {error && <p>Error: {error.message}</p>}
      <input type="text" placeholder="Sibiu" className={styles.search} />
      <div className={styles.content}>
        <div className={styles.display}>
          {data
                ?.map((s) => ({
                  ...s,
                  programs:
                    specializationId === null
                      ? s.programs
                      : s.programs.filter(
                          (p) => p.specialization_id === specializationId,
                        ),
                }))
                .filter((s) => s.programs.length > 0)
                .map((s) => (
                  <SchoolCard key={s.school_id} school={s} />
                ))}
        </div>
        <div className={styles.filters}>
          <SpecializationChips
            value={specializationId}
            onChange={setSpecializationId}
          />
        </div>
      </div>
    </div>
  );
}
