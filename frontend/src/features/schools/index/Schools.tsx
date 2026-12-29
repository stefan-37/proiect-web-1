import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Search, SearchX, X } from "lucide-react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import CitySelect from "../../../components/CitySelect";
import MeanInput from "../../../components/MeanInput";
import SpecializationChips from "../../../components/SpecializationChips";
import type { SchoolsParams } from "../../../services/schools/api";
import { useSchools } from "../../../services/schools/hooks";
import { parseMean } from "../../../utils/mean";
import SchoolCard from "./SchoolCard";
import styles from "./Schools.module.css";
import SchoolCardSkeleton from "./SchoolCardSkeleton";

export default function Schools() {
  const filters = useSearch({ from: "/schools/" });
  const navigate = useNavigate({ from: "/schools/" });

  const setFilter = (patch: Partial<SchoolsParams>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

  // Text inputs keep a local draft; only valid / debounced values reach the URL.
  const [meanText, setMeanText] = useState(filters.mean?.toString() ?? "");
  const [name, setName] = useState(filters.name ?? "");
  const nameTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(nameTimer.current), []);

  const changeName = (value: string, delay = 400) => {
    setName(value);
    clearTimeout(nameTimer.current);
    nameTimer.current = window.setTimeout(
      () => setFilter({ name: value.trim() || undefined }),
      delay,
    );
  };

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSchools(filters);

  const schools = data?.pages.flatMap((page) => page.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  const hasFilters = Boolean(
    filters.name ||
    filters.city ||
    filters.mean !== undefined ||
    filters.specialization_id !== undefined,
  );

  const meanInvalid = meanText.trim() !== "" && parseMean(meanText) === null;

  return (
    <main className={styles.page}>
      <title>Licee și medii de admitere | Liceul Meu</title>
      <Breadcrumbs items={[{ label: "Acasă", to: "/" }, { label: "Licee" }]} />
      <h1>Licee și medii de admitere</h1>
      {error && <p>Error: {error.message}</p>}
      <div className={styles.content}>
        <aside aria-labelledby="filtre-t" className={`card ${styles.filters}`}>
          <h2 id="filtre-t" className={styles.filtersTitle}>
            Filtre
          </h2>
          <div className={styles.group}>
            <CitySelect
              value={filters.city ?? ""}
              onChange={(city) => setFilter({ city: city || undefined })}
            />
          </div>
          <div className={styles.group}>
            <MeanInput
              value={meanText}
              invalid={meanInvalid}
              onChange={(v) => {
                setMeanText(v);
                const parsed = parseMean(v);
                if (parsed !== null || v.trim() === "") {
                  setFilter({ mean: parsed ?? undefined });
                }
              }}
            />
          </div>
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Profil</legend>
            <div className={styles.chips}>
              <SpecializationChips
                value={filters.specialization_id ?? null}
                onChange={(id) =>
                  setFilter({ specialization_id: id ?? undefined })
                }
                showDescription
              />
            </div>
          </fieldset>
        </aside>
        <div className={styles.results}>
          <div role="search" className={styles.searchBox}>
            <label htmlFor="q" className={styles.srOnly}>
              Caută liceu după nume
            </label>
            <Search
              size={18}
              aria-hidden="true"
              className={styles.searchIcon}
            />
            <input
              id="q"
              type="search"
              autoComplete="off"
              placeholder="Caută după numele liceului"
              className={`input ${styles.search}`}
              value={name}
              onChange={(e) => changeName(e.target.value)}
            />
            {name && (
              <button
                type="button"
                aria-label="Șterge căutarea"
                className={styles.clear}
                onClick={() => changeName("", 0)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          {!isLoading && !error && schools.length === 0 ? (
            <div role="status" className={`card ${styles.empty}`}>
              <SearchX
                size={32}
                aria-hidden="true"
                className={styles.emptyIcon}
              />
              <h2 className={styles.emptyTitle}>Niciun liceu găsit</h2>
              <p className={styles.emptyText}>
                {hasFilters
                  ? "Încearcă un alt nume sau elimină din filtrele active."
                  : "Nu există licee disponibile momentan."}
              </p>
            </div>
          ) : (
            <div className={styles.display} aria-busy={isLoading || undefined}>
              {isLoading
                ? Array.from({ length: 6 }, (_, i) => (
                    <SchoolCardSkeleton key={i} />
                  ))
                : schools.map((s) => (
                    <SchoolCard
                      key={s.school_id}
                      school={s}
                      mean={filters.mean}
                    />
                  ))}
            </div>
          )}
          {schools.length > 0 && (
            <div className={styles.loadMore}>
              <p className={styles.count}>
                Afișate {schools.length} din {total} licee
              </p>
              {hasNextPage && (
                <button
                  type="button"
                  className="btn btn--outline"
                  disabled={isFetchingNextPage}
                  onClick={() => fetchNextPage()}
                  data-umami-event="load-more-schools"
                >
                  {isFetchingNextPage ? "Se încarcă..." : "Încarcă mai multe"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
