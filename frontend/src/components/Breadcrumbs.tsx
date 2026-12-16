import { Fragment } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import styles from "./Breadcrumbs.module.css";

export type Crumb =
  | ({ label: string } & Pick<LinkProps, "to" | "params" | "search">)
  | { label: string; to?: undefined };

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={styles.list}>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <Fragment key={`${item.label}-${i}`}>
              {i > 0 && (
                <li aria-hidden="true" className={styles.sep}>
                  <ChevronRight size={14} />
                </li>
              )}
              <li className={styles.item}>
                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    params={item.params}
                    search={item.search}
                    className={styles.link}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className={styles.current}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
