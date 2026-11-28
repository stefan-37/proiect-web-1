import styles from "./Steps.module.css";

const STEPS = [
  {
    title: "Dai Evaluarea Națională",
    text: "Română și matematică, în iunie.",
  },
  {
    title: "Afli media",
    text: "Ea te așază în clasamentul județului.",
  },
  {
    title: "Completezi fișa",
    text: "Pe 12–19 iulie, cât mai multe opțiuni. Afli liceul pe 22 iulie.",
  },
];

export default function Steps() {
  return (
    <section aria-labelledby="cum-t" className={styles.section}>
      <h2 id="cum-t" className={styles.title}>
        Cum se intră la liceu
      </h2>
      <ol className={styles.list}>
        {STEPS.map((step, i) => (
          <li key={step.title} className={styles.step}>
            <span className={styles.number}>{i + 1}</span>
            <div>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className={styles.source}>
        Datele sunt din proiectul de calendar 2027 al Ministerului Educației.
      </p>
    </section>
  );
}
