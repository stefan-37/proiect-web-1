import Form from "./components/Form";
import Heading from "./components/Heading";
import Steps from "./components/Steps";
import styles from "./Home.module.css";

export default function Home() {
  return (
    <main>
      <title>Liceul Meu | Găsește liceul potrivit pentru media ta</title>
      <meta
        name="description"
        content="Găsește liceul potrivit pentru media ta"
      />
      <section className={styles.hero}>
        <Heading />
        <Form />
      </section>
      <Steps />
    </main>
  );
}
