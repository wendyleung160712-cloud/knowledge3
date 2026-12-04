import fs from 'node:fs';

const s = fs.readFileSync(new URL('../public/liuxiaoyan-action/learning.js', import.meta.url), 'utf8');

// Find default settings / empty save
for (const needle of [
  'planMode',
  'settings:',
  'notebook:',
  'batch:',
  'goal:',
  'class Ze',
  'newStudy',
  'emptyStudy',
  'defaultData',
  'version:',
  '"zk"',
]) {
  const idx = s.indexOf(needle);
  console.log(`\n=== ${needle} @${idx} ===`);
  if (idx >= 0) console.log(s.slice(Math.max(0, idx - 40), idx + 420));
}

// Look near ca() return to see how notebook is written
const ca = s.indexOf('function ca(n,{name:e,text:a}');
console.log('\n=== ca full-ish ===\n', s.slice(ca, ca + 1800));
