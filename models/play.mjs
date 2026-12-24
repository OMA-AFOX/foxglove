// What you see while playing, at the detail you can make out from the game's camera.
import { PIECES as fox } from './fox.mjs';
import { PIECES as props } from './props.mjs';
import { lighter, named } from './title.mjs';

export const PIECES = {
  ...named('fox', lighter(fox, 1.75, null, { cape: 1.15, sword: 1.4, eye: 1, tail: 1.5, head: 1.4 })),
  ...named('props', lighter(props, 1.5, ['tree', 'apples', 'bush', 'bushFar', 'glove', 'rockA', 'rockB', 'house', 'bridge', 'fence', 'fire', 'sheep', 'barrel'], { tree: 1.75, house: 1.55, bush: 1.7, bushFar: 1, apples: 1.4, sheep: 1.7, rockA: 1.3, rockB: 1.3 })),
};
