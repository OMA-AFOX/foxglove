// What you see while playing, at the detail you can make out from the game's camera.
import { PIECES as fox } from './fox.mjs';
import { PIECES as king } from './king.mjs';
import { PIECES as props } from './props.mjs';
import { lighter, named } from './title.mjs';

export const PIECES = {
  ...named('fox', lighter(fox, 1.9, null, { cape: 1.15, sword: 1.4, eye: 1, tail: 1.8, head: 1.5 })),
  ...named('props', lighter(props, 1.5, ['tree', 'apples', 'bush', 'bushFar', 'glove', 'rockA', 'rockB', 'house', 'bridge', 'fence', 'fire', 'sheep', 'barrel', 'menhir', 'dial'], { dial: 1.9, tree: 2.05, house: 2.15, bush: 2.1, glove: 2.2, bridge: 1.8, bushFar: 1, apples: 1.4, sheep: 1.7, rockA: 1.3, rockB: 1.3 })),
  ...named('king', lighter(king, 1.8, ['body', 'head', 'wing', 'mill', 'sails'], { mill: 1.6, sails: 1.6 })),
};
