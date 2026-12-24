// Everything the title picture needs, in one small file, at the detail you can actually see from there.
import { PIECES as fox } from './fox.mjs';
import { PIECES as king } from './king.mjs';
import { PIECES as foes } from './foes.mjs';
import { PIECES as props } from './props.mjs';

export const lighter = (set, by, names, special = {}) => Object.fromEntries((names ?? Object.keys(set)).map((n) => { const [parts, cell, ...rest] = set[n], k = special[n] ?? by; return [n, [parts.map((p) => ({ ...p, cell: p.cell && p.cell * k })), cell * k, ...rest]]; }));
export const named = (prefix, set) => Object.fromEntries(Object.entries(set).map(([n, v]) => [`${prefix}.${n}`, v]));
export const PIECES = {
  ...named('fox', lighter(fox, 1.6, null, { cape: 1.2, sword: 1.2, eye: 1 })), ...named('king', lighter(king, 1.9, null, { head: 1.5, sails: 1.15, mill: 1.6, crag: 1.5 })),
  ...named('foes', lighter(foes, 2.3, ['crow', 'crowHead', 'wing', 'spoon'])), ...named('props', lighter(props, 1.5, ['treeFar', 'houseFar', 'bushFar', 'dial', 'glove'], { treeFar: 1, bushFar: 1 })),
};
