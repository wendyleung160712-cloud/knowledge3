import fs from 'node:fs';

const WORD_RE = /^[a-zA-Z]+(?:[-' ][a-zA-Z]+)*$/;
const g7 = JSON.parse(fs.readFileSync(new URL('../src/data/vocab/g7.json', import.meta.url), 'utf8'));
const list = Object.values(g7)
  .flat()
  .map((w) => ({ word: w.word, meaning: w.zh }));

const seen = new Set();
for (const { word, meaning } of list) {
  const w = String(word || '')
    .replace(/\u2026/g, '...')
    .replace(/\s*\.\.\.\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!(word.includes('...') || word === 'own')) continue;
  const m = String(meaning || '').trim();
  const id = `custom:term-${w.replaceAll("'", '0').replaceAll(' ', '1')}`;
  const body = id.slice('custom:'.length);
  const reasons = [];
  if (!w || !m) reasons.push('empty');
  if (!WORD_RE.test(w) || w.length > 40) reasons.push('word_re');
  if (id.length > 67) reasons.push('id_len');
  if (seen.has(id)) reasons.push('dup');
  if (!/^[a-z0-9-]{8,60}$/i.test(body)) reasons.push('body');
  console.log({ orig: word, w, id, body, reasons, already: seen.has(id) });
  if (!reasons.length) seen.add(id);
}
