import fs from 'node:fs';

const s = fs.readFileSync(new URL('../public/liuxiaoyan-action/learning.js', import.meta.url), 'utf8');

const keys = [...s.matchAll(/liuxiaoyan-action[^"'`]{0,100}/g)].slice(0, 40).map((m) => m[0]);
console.log('KEY_SNIPS\n', [...new Set(keys)].join('\n'));

for (const needle of ['customBook', 'customBookLocal', '今日', 'dailyGoal', 'plan', 'notebook']) {
  const idx = s.indexOf(needle);
  console.log('\n===', needle, idx, '===');
  if (idx >= 0) console.log(s.slice(Math.max(0, idx - 80), idx + 350));
}
