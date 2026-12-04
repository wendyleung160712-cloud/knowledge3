import fs from 'node:fs';

const s = fs.readFileSync(new URL('../public/liuxiaoyan-action/learning.js', import.meta.url), 'utf8');

// Find profile defaults with notebook
const needles = [
  'saved:[],custom:[]',
  'custom:[],saved:[]',
  'notes:{}',
  'customBook:',
  'function Ma(',
  'function Ca(',
  'profile=',
  'this.profile',
  'operators',
  'xp:',
  'coins:',
];

for (const needle of needles) {
  let from = 0;
  for (let i = 0; i < 2; i++) {
    const idx = s.indexOf(needle, from);
    if (idx < 0) break;
    console.log(`\n=== ${needle} #${i} @${idx} ===`);
    console.log(s.slice(Math.max(0, idx - 100), idx + 500));
    from = idx + needle.length;
  }
}
