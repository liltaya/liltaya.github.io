// Small, dependency-free helpers shared by the build-time charts and the lab benches.

export type Mapper = (value: number) => number;

export function linear(domain: readonly [number, number], range: readonly [number, number]): Mapper {
  const span = domain[1] - domain[0] || 1;
  return (value) => range[0] + ((value - domain[0]) / span) * (range[1] - range[0]);
}

export function extent(...series: readonly (number | null)[][]): [number, number] {
  let low = Infinity;
  let high = -Infinity;
  for (const values of series) {
    for (const value of values) {
      if (value === null || !Number.isFinite(value)) continue;
      if (value < low) low = value;
      if (value > high) high = value;
    }
  }
  return low === Infinity ? [0, 1] : [low, high];
}

/** Pads a domain so a flat line still has room above and below it. */
export function padded([low, high]: readonly [number, number], share = 0.08): [number, number] {
  const span = high - low || Math.abs(high) || 1;
  return [low - span * share, high + span * share];
}

/** SVG path through the points, lifted across missing values. */
export function linePath(xs: readonly number[], ys: readonly (number | null)[], sx: Mapper, sy: Mapper): string {
  let path = '';
  let pen = false;
  for (let i = 0; i < xs.length; i += 1) {
    const x = xs[i];
    const y = ys[i];
    if (x === undefined || y === undefined || y === null || !Number.isFinite(y)) {
      pen = false;
      continue;
    }
    path += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
    pen = true;
  }
  return path;
}

/** Index of the sample at or just before a value in an ascending list. */
export function indexAt(xs: readonly number[], value: number): number {
  let low = 0;
  let high = xs.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if ((xs[middle] ?? Infinity) <= value) low = middle;
    else high = middle - 1;
  }
  return low;
}

export function formatNumber(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'n/a';
  return value.toLocaleString('en-CA', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function minutes(seconds: number): string {
  const whole = Math.round(seconds / 60);
  return `${whole} min`;
}
