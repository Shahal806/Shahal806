import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('profile has three clickable local graphics and valid artwork', async () => {
  const doc = await read('README.md');
  const cards = [...doc.matchAll(/\[!\[([^\]]+)\]\((assets\/[a-z]+\.svg)\)\]\((https:\/\/[^)]+)\)/g)];
  assert.equal(cards.length, 3);
  for (const [, alt, path, link] of cards) {
    const image = await read(path);
    assert.ok(alt.length > 10);
    assert.ok(['shahal806.github.io', 'huggingface.co'].includes(new URL(link).hostname));
    assert.match(image, /^<svg\b[\s\S]*<\/svg>\s*$/);
    assert.doesNotMatch(image, /<script|<foreignObject|\b(?:href|onload)\s*=/i);
  }
});

test('all three project groups have an expandable heading', async () => {
  const doc = await read('README.md');
  const sections = [...doc.matchAll(/<details open>\s*<summary>([^<]+)<\/summary>[\s\S]*?<\/details>/g)];
  assert.equal(sections.length, 3);
  assert.equal(new Set(sections.map(([, heading]) => heading)).size, 3);
  assert.doesNotMatch(doc, /<script|<iframe/i);
});

test('root guide documents testing and preserves approval boundaries', async () => {
  const doc = await read('AGENTS.md');
  assert.match(doc, /npm run test/);
  assert.match(doc, /without explicit approval/);
  assert.match(doc, /Linux checks do not verify Windows/);
});
