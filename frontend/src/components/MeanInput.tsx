import { useId } from "react";
import styles from "./MeanInput.module.css";

type MeanInputProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  label?: string;
  placeholder?: string;
};

export default function MeanInput({
  value,
  onChange,
  disabled = false,
  invalid = false,
  id,
  label = "Media ta",
  placeholder = "ex. 8,75",
}: MeanInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errId = `${inputId}-err`;

  return (
    <>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        className={`input ${styles.control} ${styles.mean}`}
        value={value}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={invalid ? errId : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {invalid && (
        <span id={errId} role="alert" className={styles.error}>
          Scrie o medie între 1 și 10.
        </span>
      )}
    </>
  );
}
