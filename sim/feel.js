// How the fox moves and how the camera follows. These are the numbers to agree on before the valley is built.
export const PLAN = { run: 5.2, start: 0.08, stop: 0.06, turn: 900, rollLength: 3.6, rollTime: 0.42, rollGap: 0.12, far: 18, tilt: 52, lead: 2, follow: 0.12 };
/** Two other ways it could feel, to compare with the plan */
export const LIGHT = { ...PLAN, run: 6.4, start: 0.04, stop: 0.04, turn: 1440, rollLength: 4.4, rollTime: 0.38, rollGap: 0.05, far: 19.5, lead: 2.6, follow: 0.08 };
export const HEAVY = { ...PLAN, run: 4.6, start: 0.22, stop: 0.2, turn: 540, rollLength: 3.2, rollTime: 0.5, rollGap: 0.28, far: 16.5, lead: 1.4, follow: 0.2 };
/** name: [words, lowest, highest, step, unit] */
export const SLIDERS = {
  Running: { run: ['Top speed', 3, 9, 0.1, 'm/s'], start: ['Time to reach it', 0, 0.5, 0.01, 's'], stop: ['Time to stop', 0, 0.5, 0.01, 's'], turn: ['Turning round', 180, 1440, 20, '°/s'] },
  Rolling: { rollLength: ['How far', 1.5, 7, 0.1, 'm'], rollTime: ['How long it takes', 0.2, 0.8, 0.01, 's'], rollGap: ['Wait before the next', 0, 1, 0.01, 's'] },
  Camera: { far: ['Distance', 11, 28, 0.5, 'm'], tilt: ['Looking down', 32, 72, 1, '°'], lead: ['Looks ahead by', 0, 5, 0.1, 'm'], follow: ['Lag', 0, 0.6, 0.01, 's'] },
};
