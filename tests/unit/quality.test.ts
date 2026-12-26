import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createQuality } from '../../src/scene/quality';

const run = (quality: ReturnType<typeof createQuality>, frames: number, delta: number, start = 0): number => {
  let now = start;
  for (let i = 0; i < frames; i += 1) {
    now += delta * 1000;
    quality.frame(delta, now);
  }
  return now;
};

describe('adaptive resolution', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { devicePixelRatio: 2 });
  });

  it('climbs to the device resolution when frames are fast', () => {
    const applied: number[] = [];
    const quality = createQuality((dpr) => applied.push(dpr), false);
    expect(quality.dpr).toBe(0.75);
    run(quality, 120, 1 / 60);
    expect(quality.dpr).toBe(2);
    expect(applied.at(-1)).toBe(2);
  });

  it('respects a lower ceiling on touch devices', () => {
    const quality = createQuality(() => undefined, true);
    run(quality, 200, 1 / 60);
    expect(quality.dpr).toBe(1.5);
  });

  it('drops quickly on a machine that cannot keep up', () => {
    const quality = createQuality(() => undefined, false);
    run(quality, 40, 0.08);
    expect(quality.dpr).toBe(0.6);
  });

  it('ignores an isolated stall', () => {
    const quality = createQuality(() => undefined, false);
    const now = run(quality, 120, 1 / 60);
    quality.frame(0.1, now + 100);
    quality.frame(0.1, now + 200);
    run(quality, 40, 1 / 60, now + 200);
    expect(quality.dpr).toBe(2);
  });

  it('recovers after a slow spell, but not straight back to the level that failed', () => {
    const quality = createQuality(() => undefined, false);
    let now = run(quality, 120, 1 / 60);
    expect(quality.dpr).toBe(2);
    now = run(quality, 40, 0.04, now);
    const lowered = quality.dpr;
    expect(lowered).toBeLessThan(2);
    now = run(quality, 60, 1 / 60, now);
    expect(quality.dpr).toBeGreaterThanOrEqual(lowered);
    expect(quality.dpr).toBeLessThan(2);
    run(quality, 200, 1 / 60, now + 31_000);
    expect(quality.dpr).toBe(2);
  });
});
