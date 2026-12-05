import { useLayoutEffect, useRef } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatMean as fmt,
  programLabel,
  seriesKey,
  type ProgramWithYears,
  type YearRow,
} from "../../../../utils/yearlyMeans";
import styles from "./YearlyMeansChart.module.css";

const SERIES_COLORS = ["var(--series-1)", "var(--series-2)", "var(--series-3)"];

type YearlyMeansChartProps = {
  programs: ProgramWithYears[];
  rows: YearRow[];
  /** The student's mean, drawn as a dashed line. */
  grade?: number;
};

export default function YearlyMeansChart({
  programs,
  rows,
  grade,
}: YearlyMeansChartProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const minChartWidth = rows.length > 6 ? rows.length * 64 : undefined;

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [rows.length]);

  const series = programs.map((p, i) => ({
    key: seriesKey(p.program_id),
    name: programLabel(p, programs),
    color: SERIES_COLORS[i % SERIES_COLORS.length],
  }));

  return (
    <>
      <ul aria-label="Legendă" className={styles.legend}>
        {series.map((s) => (
          <li key={s.key}>
            <span
              className={styles.swatch}
              style={{ background: s.color }}
              aria-hidden="true"
            />
            {s.name}
          </li>
        ))}
        {grade !== undefined && (
          <li>
            <span className={styles.swatchDashed} aria-hidden="true" />
            Media ta
          </li>
        )}
      </ul>
      <div ref={scrollRef} className={styles.scroll}>
        <div
          className={styles.chart}
          style={minChartWidth ? { minWidth: minChartWidth } : undefined}
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart
              data={rows}
              margin={{ top: 16, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid vertical={false} stroke="var(--muted)" />
              <XAxis
                dataKey="year"
                axisLine={false}
                tickLine={false}
                padding={{ left: 16, right: 16 }}
                tick={{ fill: "var(--muted-foreground)", fontSize: 13 }}
              />
              <YAxis
                domain={["auto", 10]}
                width="auto"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 13 }}
                tickFormatter={(v: number) => v.toLocaleString("ro-RO")}
              />
              <Tooltip
                cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 2 }}
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <div className={styles.tip}>
                      <div className={styles.tipYear}>{label}</div>
                      {payload.map((p) => (
                        <div key={String(p.dataKey)} className={styles.tipRow}>
                          <span
                            className={styles.tipDot}
                            style={{ background: p.color }}
                            aria-hidden="true"
                          />
                          <span className={styles.tipName}>{p.name}</span>
                          <strong>{fmt(Number(p.value))}</strong>
                        </div>
                      ))}
                    </div>
                  ) : null
                }
              />
              {grade !== undefined && (
                <ReferenceLine
                  y={grade}
                  ifOverflow="extendDomain"
                  stroke="var(--foreground-2)"
                  strokeWidth={2}
                  strokeDasharray="6 5"
                  label={{
                    value: `Media ta ${fmt(grade)}`,
                    position: "insideTopLeft",
                    fill: "var(--foreground-2)",
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                />
              )}
              {series.map((s) => (
                <Line
                  key={s.key}
                  type="linear"
                  dataKey={s.key}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={2}
                  isAnimationActive={false}
                  dot={{
                    r: 4.5,
                    fill: s.color,
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                    fill: s.color,
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
