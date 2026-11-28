export function parseMean(value: string): number | null {
  const n = Number(value.trim().replace(",", "."));
  if (!value.trim() || Number.isNaN(n) || n < 1 || n > 10) return null;
  return n;
}
