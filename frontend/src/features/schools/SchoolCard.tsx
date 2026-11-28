import { Link } from "@tanstack/react-router";
import type { Program } from "../../services/programs/types";
import type { School } from "../../services/schools/types";
import styles from "./SchoolCard.module.css";

type SchoolCardProp = {
  school: School;
};

export default function SchoolCard({ school }: SchoolCardProp) {
  const link = {
    to: "/schools/$schoolId",
    params: { schoolId: String(school.school_id) },
  } as const;

  return (
    <article className={`card ${styles.card}`}>
      <h2 className={styles.name}>
        <Link {...link}>{school.name}</Link>
      </h2>
      <ul className={styles.programs}>
        {school.programs.map((p: Program) => (
          <li key={p.program_id}>
            <div className={styles.programName}>{p.name}</div>
            <div className={styles.meta}>
              Media profilului{" "}
              {p.mean.toLocaleString("ro-RO", { minimumFractionDigits: 2 })} ·{" "}
              {p.teaching_language}
            </div>
          </li>
        ))}
      </ul>
      <Link {...link} className={styles.more}>
        Vezi liceul →
      </Link>
    </article>
  );
}
