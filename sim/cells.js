// The floor of a fight is a grid of half-metre squares.
export const CELL = 0.5;
export const cell = (g, x, z) => { const i = Math.floor((x - g.yard.x + g.yard.wide / 2) / CELL), j = Math.floor((z - g.yard.z + g.yard.deep / 2) / CELL); return i < 0 || j < 0 || i >= g.W || j >= g.H ? -1 : j * g.W + i; };
