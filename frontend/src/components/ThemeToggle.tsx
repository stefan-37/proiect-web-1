import { useState } from "react";
import { applyTheme, getTheme, type Theme } from "../utils/theme";
import { Moon, Sun, Monitor, type LucideIcon } from "lucide-react";
import styles from "./ThemeToggle.module.css";

const THEMES: { value: Theme; icon: LucideIcon; label: string }[] = [
  { value: "system", icon: Monitor, label: "System theme" },
  { value: "light", icon: Sun, label: "Light theme" },
  { value: "dark", icon: Moon, label: "Dark theme" },
];

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getTheme);

  return (
    <div className={styles.pill}>
      {THEMES.map(({ value, icon: Icon }) => (
        <button
          key={value}
          className={value === theme ? styles.active : undefined}
          onClick={() => {
            setTheme(value);
            applyTheme(value);
          }}
          aria-label={`Switch to ${value} theme`}
        >
          <Icon size={16} />
        </button>
      ))}
    </div>
  );
}
