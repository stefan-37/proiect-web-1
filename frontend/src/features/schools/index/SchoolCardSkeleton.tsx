import cardStyles from "./SchoolCard.module.css";
import styles from "./SchoolCardSkeleton.module.css";

const PROGRAM_ROWS = [
  { name: "72%", meta: "58%" },
  { name: "84%", meta: "64%" },
  { name: "62%", meta: "50%" },
] as const;

export default function SchoolCardSkeleton() {
  return (
    <article className={`card ${cardStyles.card}`} aria-hidden="true">
      <div className={styles.title}>
        <span
          className={`${styles.line} ${styles.titleLine}`}
          style={{ width: "85%" }}
        />
        <span
          className={`${styles.line} ${styles.titleLine}`}
          style={{ width: "55%" }}
        />
      </div>
      <ul className={cardStyles.programs}>
        {PROGRAM_ROWS.map((row, i) => (
          <li key={i} className={styles.program}>
            <span
              className={`${styles.line} ${styles.programLine}`}
              style={{ width: row.name }}
            />
            <span
              className={`${styles.line} ${styles.metaLine}`}
              style={{ width: row.meta }}
            />
          </li>
        ))}
      </ul>
      <div className={cardStyles.more}>
        <span className={`${styles.line} ${styles.moreLine}`} />
      </div>
    </article>
  );
}
