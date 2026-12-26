import type { Group } from 'three';

export interface Model {
  group: Group;
  update(seconds: number): void;
}
export type ModelKey = 'forge' | 'aero' | 'buildscope' | 'construction' | 'platform' | 'robot' | 'virus' | 'lab' | 'notes';
export const C: Record<string, number>;
export const builders: Record<ModelKey, () => Model>;
export const LOOP: Record<ModelKey, number>;
export function makePlatform(): Group;
