import fs from 'node:fs';

const s = fs.readFileSync(new URL('../public/liuxiaoyan-action/learning.js', import.meta.url), 'utf8');

for (const needle of [
  'localStorage',
  'pages:',
  'provider',
  'selectedBook',
  'bookId',
  'pack:',
  'Yi=',
  'customBook:{',
  'function ca(',
  'WordGame',
]) {
  let from = 0;
  let n = 0;
  while (n < 3) {
    const idx = s.indexOf(needle, from);
    if (idx < 0) break;
    console.log(`\n=== ${needle} #${n} @${idx} ===`);
    console.log(s.slice(Math.max(0, idx - 60), idx + 280));
    from = idx + needle.length;
    n += 1;
  }
}

// Find default notebook / save shape near validation vi(
const idx = s.indexOf('function vi(');
console.log('\n=== vi validation ===\n', s.slice(idx, idx + 900));
