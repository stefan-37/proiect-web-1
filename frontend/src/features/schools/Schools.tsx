import { useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import CitySelect from "../../components/CitySelect";
import MeanInput from "../../components/MeanInput";
import SpecializationChips from "../../components/SpecializationChips";
import { useSchools } from "../../services/schools/hooks";
import { parseMean } from "../../utils/mean";
import SchoolCard from "./SchoolCard";
import styles from "./Schools.module.css";

export default function Schools() {
  const filter = useSearch({ from: "/schools/" });

  const [city, setCity] = useState(filter.city ?? "");
  const [mean, setMean] = useState(
    filter.mean !== undefined ? String(filter.mean) : "",
  );
  const [specializationId, setSpecializationId] = useState<number | null>(
    filter.specialization_id ?? null,
  );
  const [search, setSearch] = useState("");

  const { data, isLoading, error } = useSchools({
    city: city || undefined,
  });

  const parsedMean = parseMean(mean);
  const meanInvalid = mean.trim() !== "" && parsedMean === null;
  const query = search.trim().toLowerCase();

  const filteredSchools = data
    ?.filter((s) => !query || s.name.toLowerCase().includes(query))
    .map((s) => ({
      ...s,
      programs: s.programs.filter(
        (p) =>
          (specializationId === null ||
            p.specialization_id === specializationId) &&
          (parsedMean === null || p.mean <= parsedMean),
      ),
    }))
    .filter((s) => s.programs.length > 0);

  return (
    <div className={styles.page}>
      {isLoading && <p>Loading...</p>}
      {error && <p>Error: {error.message}</p>}
      <div className={styles.content}>
        <div className={styles.results}>
          <div role="search" className={styles.searchBox}>
            <label htmlFor="q" className={styles.srOnly}>
              Caută liceu după nume
            </label>
            <Search size={18} aria-hidden="true" className={styles.searchIcon} />
            <input
              id="q"
              type="search"
              autoComplete="off"
              placeholder="Caută după numele liceului"
              className={`input ${styles.search}`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                aria-label="Șterge căutarea"
                className={styles.clear}
                onClick={() => setSearch("")}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className={styles.display}>
            {filteredSchools?.map((s) => (
              <SchoolCard key={s.school_id} school={s} />
            ))}
          </div>
        </div>
        <aside aria-labelledby="filtre-t" className={`card ${styles.filters}`}>
          <h2 id="filtre-t" className={styles.filtersTitle}>
            Filtre
          </h2>
          <div className={styles.group}>
            <CitySelect value={city} onChange={setCity} />
          </div>
          <div className={styles.group}>
            <MeanInput value={mean} onChange={setMean} invalid={meanInvalid} />
          </div>
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Profil</legend>
            <div className={styles.chips}>
              <SpecializationChips
                value={specializationId}
                onChange={setSpecializationId}
                showDescription
              />
            </div>
          </fieldset>
        </aside>
      </div>
    </div>
  );
}
