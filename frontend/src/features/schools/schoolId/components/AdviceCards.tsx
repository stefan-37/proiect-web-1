import styles from "./AdviceCards.module.css";

export default function AdviceCards() {
  return (
    <div className={styles.row}>
      <section aria-labelledby="fisa-t" className={`${styles.card} ${styles.accent}`}>
        <h2 id="fisa-t" className={styles.title}>
          Cum treci liceul pe fișă
        </h2>
        <ol className={styles.list}>
          <li>
            Scrii <strong>codul specializării</strong>, nu numele liceului.
          </li>
          <li>
            Pune opțiunile în ordinea reală a preferințelor: nu pierzi nimic
            dacă pui primul un liceu greu.
          </li>
          <li>
            Adaugă și opțiuni sigure, sub media ta, ca să nu rămâi
            nerepartizat.
          </li>
        </ol>
      </section>

      <section aria-labelledby="info-t" className={`card ${styles.card}`}>
        <h2 id="info-t" className={styles.title}>
          Bine de știut
        </h2>
        <ul className={`${styles.list} ${styles.muted}`}>
          <li>
            Media de intrare se schimbă de la an la an. Uită-te și la locul tău
            în clasamentul județului.
          </li>
        </ul>
      </section>
    </div>
  );
}
