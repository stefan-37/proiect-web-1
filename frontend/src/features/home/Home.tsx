import Form from "./components/Form";
import Heading from "./components/Heading";
import Steps from "./components/Steps";
import styles from "./Home.module.css";

export default function Home() {
  return (
    <main>
      <section className={styles.hero}>
        <Heading />
        <Form />
      </section>
      <Steps />
    </main>
  );
}
