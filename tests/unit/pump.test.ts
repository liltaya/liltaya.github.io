import { describe, expect, it } from 'vitest';
import { CATALOGUE_HEAD, LITRES_PER_MINUTE, LOOP, PUMP, operatingPoint, pumpHead, shaftPower, vapourPressure } from '../../src/lib/pump';

const nominal = { speed: 1, throttle: 1, strainer: 1, temperature: 30 };

describe('pump model', () => {
  it('meets the closed form for the steady flow without cavitation', () => {
    const expected = Math.sqrt(PUMP.shutoffHead / (PUMP.headCurve + LOOP.resistance + LOOP.suctionResistance));
    expect(operatingPoint(nominal).flow).toBeCloseTo(expected, 8);
  });

  it('delivers about 2 L/s in the cell, as the engine parameters say', () => {
    expect(operatingPoint(nominal).flow * 1000).toBeCloseTo(1.97, 1);
  });

  it('stays within 0.83 m of every catalogue head point', () => {
    for (const [litres, head] of CATALOGUE_HEAD) {
      expect(Math.abs(pumpHead(1, litres / LITRES_PER_MINUTE) - head)).toBeLessThanOrEqual(0.835);
    }
  });

  it('follows the affinity laws', () => {
    const full = operatingPoint(nominal);
    const half = operatingPoint({ ...nominal, speed: 0.5 });
    expect(half.flow / full.flow).toBeCloseTo(0.5, 6);
    expect(half.head / full.head).toBeCloseTo(0.25, 6);
    expect(shaftPower(0.5, half.flow) / shaftPower(1, full.flow)).toBeCloseTo(0.125, 6);
  });

  it('matches steam-table vapour pressures within 1 %', () => {
    for (const [temperature, pascal] of [[20, 2339], [25, 3170], [60, 19946], [100, 101325]] as const) {
      expect(Math.abs(vapourPressure(temperature) / pascal - 1)).toBeLessThan(0.01);
    }
  });

  it('loses head when a clogged strainer uses up the suction margin', () => {
    const clear = operatingPoint({ ...nominal, temperature: 60 });
    const clogged = operatingPoint({ ...nominal, temperature: 60, strainer: 12 });
    expect(clear.cavitation).toBe(0);
    expect(clogged.margin).toBeLessThan(0.5);
    expect(clogged.cavitation).toBeGreaterThan(0);
    expect(clogged.flow).toBeLessThan(clear.flow);
  });

  it('never reports more hydraulic power than shaft power', () => {
    for (let throttle = 0.25; throttle <= 8; throttle *= 2) {
      const point = operatingPoint({ ...nominal, throttle });
      expect(point.efficiency).toBeGreaterThan(0);
      expect(point.efficiency).toBeLessThan(0.6);
    }
  });
});
