import { useSpecializations } from "../services/specializations/hooks";
import styles from "./SpecializationChips.module.css";

type SpecializationChipsProps = {
  value: number | null;
  onChange: (id: number | null) => void;
  showDescription?: boolean;
};

export default function SpecializationChips({
  value,
  onChange,
  showDescription = false,
}: SpecializationChipsProps) {
  const {
    data: specializations = [],
    isLoading,
    error,
  } = useSpecializations();

  const selected = specializations.find((s) => s.specialization_id === value);

  if (error) {
    return (
      <p role="alert" className={styles.error}>
        {error.message}
      </p>
    );
  }

  return (
    <>
      <button
        type="button"
        className="toggle"
        aria-pressed={value === null}
        onClick={() => onChange(null)}
      >
        Toate
      </button>
      {isLoading && <span className={styles.hint}>Se încarcă...</span>}
      {specializations.map((s) => (
        <button
          key={s.specialization_id}
          type="button"
          className="toggle"
          aria-pressed={s.specialization_id === value}
          onClick={() =>
            onChange(value === s.specialization_id ? null : s.specialization_id)
          }
        >
          {s.name}
        </button>
      ))}
      {showDescription && selected?.description && (
        <p className={styles.hint}>{selected.description}</p>
      )}
    </>
  );
}
