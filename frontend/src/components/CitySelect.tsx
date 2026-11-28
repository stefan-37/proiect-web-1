import { useId } from "react";
import { useCities } from "../services/schools/hooks";
import styles from "./CitySelect.module.css";

type CitySelectProps = {
  value: string;
  onChange: (city: string) => void;
  id?: string;
  label?: string;
};

export default function CitySelect({
  value,
  onChange,
  id,
  label = "Orașul",
}: CitySelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const { data: cities = [], isLoading, error } = useCities();

  return (
    <>
      <label htmlFor={selectId} className={styles.label}>
        {label}
      </label>
      <select
        id={selectId}
        className={`input ${styles.control}`}
        value={value}
        disabled={isLoading}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Toate orașele</option>
        {cities.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      {error && (
        <span role="alert" className={styles.error}>
          {error.message}
        </span>
      )}
    </>
  );
}
