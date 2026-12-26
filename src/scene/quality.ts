// Chooses the pixel ratio of a 3D view from how long its frames really take.
//
// It starts below full resolution and climbs while frames are fast, steps down when they
// are slow, and can always climb again later, so one bad moment (a page still loading,
// a tab that was in the background) never leaves the picture blurred for good.
export interface Quality {
  readonly dpr: number;
  frame(delta: number, now: number): void;
}

const FLOOR = 0.6;
const WARM_UP = 10;
const WINDOW = 16;

export function createQuality(apply: (dpr: number) => void, coarse: boolean): Quality {
  const ceiling = (): number => Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
  let dpr = Math.min(ceiling(), 0.75);
  let seen = 0;
  let sum = 0;
  let count = 0;
  let stalls = 0;
  let crawl = 0;
  let failedAt = Infinity;
  let failedWhen = -Infinity;
  apply(dpr);

  const lower = (by: number, now: number): void => {
    if (dpr <= FLOOR) return;
    failedAt = dpr;
    failedWhen = now;
    dpr = Math.max(FLOOR, dpr - by);
    sum = 0;
    count = 0;
    crawl = 0;
    apply(dpr);
  };

  return {
    get dpr(): number {
      return dpr;
    },
    frame(delta: number, now: number): void {
      if (delta <= 0) return;
      // One or two very long frames are a stall (loading, a hidden tab), not a slow machine.
      if (delta > 0.09) {
        stalls += 1;
        if (stalls < 3) return;
      } else {
        stalls = 0;
      }
      seen += 1;
      if (seen <= WARM_UP) return;
      // Several frames in a row far too slow: do not wait for the whole window.
      crawl = delta > 0.05 ? crawl + 1 : 0;
      if (crawl >= 4) {
        lower(0.4, now);
        return;
      }
      sum += delta;
      count += 1;
      if (count < WINDOW) return;
      const average = sum / count;
      sum = 0;
      count = 0;
      if (average > 0.03) {
        lower(0.2, now);
      } else if (average < 0.0185 && dpr < ceiling()) {
        // Do not return to a resolution that was too slow less than half a minute ago.
        let next = Math.min(ceiling(), dpr + 0.5);
        if (next >= failedAt && now - failedWhen < 30_000) next = Math.max(dpr, failedAt - 0.2);
        if (next > dpr) {
          dpr = next;
          apply(dpr);
        }
      }
    },
  };
}
