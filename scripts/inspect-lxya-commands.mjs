import fs from 'node:fs';

const s = fs.readFileSync(new URL('../public/liuxiaoyan-action/learning.js', import.meta.url), 'utf8');

const idx = s.indexOf('window.WordGame=');
console.log(s.slice(idx, idx + 2500));

console.log('\n\n--- learning.json ---');
let from = 0;
for (let i = 0; i < 8; i++) {
  const j = s.indexOf('learning.json', from);
  if (j < 0) break;
  console.log(s.slice(j - 40, j + 120));
  from = j + 12;
}

console.log('\n\n--- selectedBook custom ---');
from = 0;
for (let i = 0; i < 10; i++) {
  const j = s.indexOf('selectedBook', from);
  if (j < 0) break;
  console.log(s.slice(j - 30, j + 160));
  from = j + 12;
}

// book ids like L="custom"
console.log('\n\n--- T( function for book ---');
const tIdx = s.indexOf('function T(');
console.log(s.slice(tIdx, tIdx + 500));
