import styles from "./Heading.module.css";

export default function Heading() {
  return (
    <div className={styles.heading}>
      <h1>Găsește liceul la care poți intra cu media ta</h1>
      <p>Scrie media de la Evaluarea Națională și vezi la ce licee ai șanse.</p>
    </div>
  );
}
