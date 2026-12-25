// Writes files.js: a fingerprint and size for every big file, so that browsers know when one's changed. Run it after baking anything.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const at = (p) => new URL(p, import.meta.url), names = [...readdirSync(at('./models/baked/')).filter((f) => f.endsWith('.mesh') && !['bits.mesh', 'satchel.mesh', 'cover.mesh'].includes(f)).map((f) => `models/baked/${f}`), 'world/land.gz', 'world/tint.webp', 'view/stuff.webp', 'view/land.webp'];
export const text = () => `// Written by files.mjs. Don't change it by hand.\nexport const FILES = {\n${names.sort().map((n) => { const b = readFileSync(at(`./${n}`)); return `  '${n}': ['${createHash('sha256').update(b).digest('hex').slice(0, 12)}', ${b.length}],`; }).join('\n')}\n};\n`;
if (process.argv[1] === at('./files.mjs').pathname) { writeFileSync(at('./files.js'), text()); console.log(names.length, 'files stamped'); }
