// The fingerprints have to match the files, or people would go on seeing old ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { text } from '../files.mjs';
test('files.js is up to date. If not, run node files.mjs', () => assert.equal(readFileSync(new URL('../files.js', import.meta.url), 'utf8'), text()));
