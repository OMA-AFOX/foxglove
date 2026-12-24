// Small helpers used everywhere.
import { Group } from '../vendor/three.js';

/** A joint: a group at a position, holding some parts */
export function joint(x, y, z, ...parts) { const g = new Group(); g.position.set(x, y, z); if (parts.length) g.add(...parts); return g; }
/** Repeatable random numbers, so scenery stays put */
export function dice(seed) { let a = seed; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; }
