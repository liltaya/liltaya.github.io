// Steady-state version of FORGE's coolant pump and loop, with the same equations and
// parameters as engine/include/forge/models/pump.hpp and engine/src/parameters.cpp in
// liltaya/forge. The engine integrates these with fluid inertia, a motor and a thermal
// network; this file only finds where the curves meet.

export const PUMP = {
  shutoffHead: 37.22, // m
  headCurve: 0.9956e6, // s^2/m^5
  shutoffPower: 818.0, // W
  powerSlope: 2.215e5, // W s/m^3
  npshRequired0: 1.3, // m
  npshRequiredQ: 9.32e7, // s^3/m^8
  cavitationHeadLoss: 0.35,
  density: 998.0, // kg/m^3
  gravity: 9.81, // m/s^2
} as const;

export const LOOP = {
  resistance: 8.4e6, // s^2/m^5
  suctionResistance: 0.2e6, // s^2/m^5
  suctionHeight: 1.5, // m, liquid level above the pump
  atmosphericPressure: 101325.0, // Pa
} as const;

/** Catalogue points of the Pedrollo CP 160B at 60 Hz, from experiments/pump_fit.py. */
export const CATALOGUE_HEAD: readonly (readonly [number, number])[] = [
  [0, 37.0], [50, 36.0], [75, 35.5], [100, 34.5], [125, 33.5], [150, 31.5], [175, 29.0], [200, 26.5], [220, 23.0],
]; // prettier-ignore

export const LITRES_PER_MINUTE = 60000;

export interface Settings {
  /** Speed as a share of rated speed, 0 to 1. */
  speed: number;
  /** Multiplier on the loop resistance: above 1 is a throttled valve. */
  throttle: number;
  /** Multiplier on the suction pipe resistance: above 1 is a clogged strainer. */
  strainer: number;
  /** Coolant temperature in degrees Celsius. */
  temperature: number;
}

export interface OperatingPoint {
  flow: number; // m^3/s
  head: number; // m
  shaftPower: number; // W
  efficiency: number; // 0 to 1
  npshAvailable: number; // m
  npshRequired: number; // m
  margin: number; // m
  cavitation: number; // 0 to 1
}

const smooth = (x: number): number => x * x * (3 - 2 * x);
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

export function pumpHead(speed: number, flow: number): number {
  return PUMP.shutoffHead * speed * speed - PUMP.headCurve * flow * Math.abs(flow);
}

export function shaftPower(speed: number, flow: number): number {
  return PUMP.shutoffPower * speed ** 3 + PUMP.powerSlope * speed * speed * flow;
}

/** Antoine equation for water, 1 to 100 °C. Returns Pa. */
export function vapourPressure(temperature: number): number {
  return 133.322 * 10 ** (8.07131 - 1730.63 / (233.426 + temperature));
}

export function npshAvailable(flow: number, temperature: number, suctionResistance: number): number {
  const reserve = (LOOP.atmosphericPressure - vapourPressure(temperature)) / (PUMP.density * PUMP.gravity) + LOOP.suctionHeight;
  const loss = Math.min(suctionResistance * flow * Math.abs(flow), Math.max(reserve, 0));
  return reserve - loss;
}

export function npshRequired(speed: number, flow: number): number {
  const q = Math.abs(flow);
  return PUMP.npshRequired0 * speed * speed + (PUMP.npshRequiredQ * q ** 3) / Math.max(speed, 0.05);
}

export function cavitationIntensity(margin: number): number {
  return smooth(clamp01((0.5 - margin) / 2));
}

export function survivingHead(available: number, required: number): number {
  return smooth(clamp01(available)) * (1 - PUMP.cavitationHeadLoss * cavitationIntensity(available - required));
}

/** Head the pump delivers once cavitation has taken its share. */
export function deliveredHead(settings: Settings, flow: number): number {
  const suction = LOOP.suctionResistance * settings.strainer;
  const available = npshAvailable(flow, settings.temperature, suction);
  return pumpHead(settings.speed, flow) * survivingHead(available, npshRequired(settings.speed, flow));
}

export function systemHead(settings: Settings, flow: number): number {
  return (LOOP.resistance * settings.throttle + LOOP.suctionResistance * settings.strainer) * flow * flow;
}

/** Flow at which the pump's delivered head equals what the loop needs, by bisection. */
export function operatingPoint(settings: Settings): OperatingPoint {
  let low = 0;
  let high = settings.speed * Math.sqrt(PUMP.shutoffHead / PUMP.headCurve);
  for (let i = 0; i < 60; i += 1) {
    const middle = (low + high) / 2;
    if (deliveredHead(settings, middle) > systemHead(settings, middle)) low = middle;
    else high = middle;
  }
  const flow = (low + high) / 2;
  const head = deliveredHead(settings, flow);
  const power = shaftPower(settings.speed, flow);
  const suction = LOOP.suctionResistance * settings.strainer;
  const available = npshAvailable(flow, settings.temperature, suction);
  const required = npshRequired(settings.speed, flow);
  return {
    flow,
    head,
    shaftPower: power,
    efficiency: power > 0 ? (PUMP.density * PUMP.gravity * flow * head) / power : 0,
    npshAvailable: available,
    npshRequired: required,
    margin: available - required,
    cavitation: cavitationIntensity(available - required),
  };
}
