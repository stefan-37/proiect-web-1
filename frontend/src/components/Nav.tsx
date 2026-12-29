import { GraduationCap } from "lucide-react";
    import { Link } from "@tanstack/react-router";
    import ThemeToggle from "./ThemeToggle";
    import styles from "./Nav.module.css";

    export default function Nav() {
      return (
        <header className={styles.nav}>
          <Link to="/" className={styles.home} aria-label="Pagina principală">
            <GraduationCap />
          </Link>
          <ThemeToggle />
        </header>
      );
    }