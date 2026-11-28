import styles from "./Heading.module.css";

export default function Heading() {
  return (
    <div className={styles.heading}>
      <p className={styles.eyebrow}>Pentru elevii de clasa a VIII-a</p>
      <h1 className={styles.title}>
        Găsește liceul la care poți intra cu media ta
      </h1>
      <p className={styles.lead}>
        Scrie media de la Evaluarea Națională și vezi la ce licee ai șanse.
      </p>
    </div>
  );
}
