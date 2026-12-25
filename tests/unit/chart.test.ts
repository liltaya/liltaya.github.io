import { describe, expect, it } from 'vitest';
import { extent, indexAt, linePath, linear, padded } from '../../src/lib/chart';

describe('chart helpers', () => {
  it('maps a domain onto a range', () => {
    const scale = linear([0, 10], [100, 200]);
    expect(scale(0)).toBe(100);
    expect(scale(5)).toBe(150);
    expect(scale(10)).toBe(200);
  });

  it('ignores missing values in an extent', () => {
    expect(extent([1, null, 5], [null, -2])).toEqual([-2, 5]);
    expect(extent([null])).toEqual([0, 1]);
  });

  it('gives a flat series room', () => {
    const [low, high] = padded([4, 4]);
    expect(low).toBeLessThan(4);
    expect(high).toBeGreaterThan(4);
  });

  it('lifts the pen across gaps', () => {
    const identity = (value: number): number => value;
    expect(linePath([0, 1, 2, 3], [0, null, 2, 3], identity, identity)).toBe('M0.0 0.0M2.0 2.0L3.0 3.0');
  });

  it('finds the sample at or before a time', () => {
    const times = [0, 30, 60, 90];
    expect(indexAt(times, 0)).toBe(0);
    expect(indexAt(times, 59)).toBe(1);
    expect(indexAt(times, 60)).toBe(2);
    expect(indexAt(times, 500)).toBe(3);
  });
});
