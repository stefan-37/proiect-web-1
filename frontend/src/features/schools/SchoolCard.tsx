import { Link } from "@tanstack/react-router";
import type { Program } from "../../services/programs/types";
import type { School } from "../../services/schools/types";
import styles from "./SchoolCard.module.css";

type SchoolCardProp = {
  school: School;
};

export default function SchoolCard({ school }: SchoolCardProp) {
  return (
    <div className={styles.card}>
      <h2>{school.name}</h2>
      {school.programs.map((p: Program) => (
        <div>
          <h5>{p.name}</h5>
          <p>Media profilului {p.mean} </p>
          <p>Limba de Predare {p.teaching_language}</p>
        </div>
      ))}
      <Link
        to="/schools/$schoolId"
        params={{ schoolId: String(school.school_id) }}
        className="btn btn--primary"
      >
        Vezi detalii
      </Link>
    </div>
  );
}
