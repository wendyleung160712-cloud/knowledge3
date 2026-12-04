import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'wordbooks');
fs.mkdirSync(outDir, { recursive: true });

const WORD_RE = /^[a-zA-Z]+(?:[-' ][a-zA-Z]+)*$/;

function termId(word) {
  return `custom:term-${word.replaceAll("'", '0').replaceAll(' ', '1')}`;
}

function toRows(entries) {
  const seen = new Set();
  const rows = [];
  const skipped = [];
  for (const { word, meaning } of entries) {
    // 教材里的省略号短语改成原作可识别的空格形式，如 provide ... with → provide with
    const w = String(word || '')
      .replace(/\u2026/g, '...')
      .replace(/\s*\.\.\.\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const m = String(meaning || '').trim().slice(0, 200);
    if (!w || !m) {
      skipped.push(w || '(empty)');
      continue;
    }
    if (!WORD_RE.test(w) || w.length > 40) {
      skipped.push(w);
      continue;
    }
    const id = termId(w);
    if (id.length > 7 + 60 || seen.has(id)) {
      skipped.push(w);
      continue;
    }
    // custom:[a-z0-9-]{8,60}
    const body = id.slice('custom:'.length);
    if (!/^[a-z0-9-]{8,60}$/i.test(body)) {
      skipped.push(w);
      continue;
    }
    seen.add(id);
    rows.push([id, w, m, '', '']);
  }
  return { rows, skipped };
}

const g7 = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'vocab', 'g7.json'), 'utf8'));
const g7List = Object.values(g7)
  .flat()
  .map((w) => ({ word: w.word, meaning: w.zh }));

const g3Units = {
  1: [
    ['ruler', '尺子'],
    ['pencil', '铅笔'],
    ['eraser', '橡皮'],
    ['crayon', '蜡笔'],
    ['bag', '袋子；书包'],
    ['pen', '钢笔'],
    ['book', '书'],
    ['schoolbag', '书包'],
    ['pencil box', '铅笔盒'],
    ['apple', '苹果'],
  ],
  2: [
    ['red', '红色'],
    ['yellow', '黄色'],
    ['green', '绿色'],
    ['blue', '蓝色'],
    ['black', '黑色'],
    ['white', '白色'],
    ['orange', '橙色'],
    ['brown', '棕色'],
    ['colour', '颜色'],
  ],
  3: [
    ['face', '脸'],
    ['ear', '耳朵'],
    ['eye', '眼睛'],
    ['nose', '鼻子'],
    ['mouth', '嘴巴'],
    ['arm', '胳膊'],
    ['hand', '手'],
    ['head', '头'],
    ['body', '身体'],
    ['leg', '腿'],
    ['foot', '脚'],
  ],
  4: [
    ['pig', '猪'],
    ['bear', '熊'],
    ['cat', '猫'],
    ['duck', '鸭子'],
    ['dog', '狗'],
    ['elephant', '大象'],
    ['monkey', '猴子'],
    ['bird', '鸟'],
    ['tiger', '老虎'],
    ['panda', '熊猫'],
  ],
  5: [
    ['bread', '面包'],
    ['juice', '果汁'],
    ['egg', '鸡蛋'],
    ['milk', '牛奶'],
    ['water', '水'],
    ['cake', '蛋糕'],
    ['fish', '鱼；鱼肉'],
    ['rice', '米饭'],
    ['lunch', '午餐'],
  ],
  6: [
    ['one', '一'],
    ['two', '二'],
    ['three', '三'],
    ['four', '四'],
    ['five', '五'],
    ['six', '六'],
    ['seven', '七'],
    ['eight', '八'],
    ['nine', '九'],
    ['ten', '十'],
    ['birthday', '生日'],
    ['plate', '盘子'],
  ],
};
const g3List = Object.values(g3Units)
  .flat()
  .map(([word, meaning]) => ({ word, meaning }));

const packs = [
  {
    stageId: 'g3',
    name: '广州三上PEP',
    list: g3List,
    file: '广州三年级-三上',
  },
  {
    stageId: 'g7',
    name: '沪教初一七上',
    list: g7List,
    file: '广州初一-七上',
  },
];

const manifest = {};

for (const pack of packs) {
  const { rows, skipped } = toRows(pack.list);
  const simple = rows.map(([, word, meaning]) => ({ word, meaning }));
  fs.writeFileSync(path.join(outDir, `${pack.file}.json`), JSON.stringify(simple));
  const gamePack = {
    stageId: pack.stageId,
    name: pack.name,
    count: rows.length,
    skipped,
    customBook: { name: pack.name, rows },
  };
  fs.writeFileSync(path.join(outDir, `${pack.file}.lxya.json`), JSON.stringify(gamePack));
  manifest[pack.stageId] = {
    name: pack.name,
    count: rows.length,
    skipped: skipped.length,
    importUrl: `/wordbooks/${pack.file}.lxya.json`,
    downloadUrl: `/wordbooks/${pack.file}.json`,
  };
  console.log(`${pack.stageId}: ${rows.length} words, skipped ${skipped.length}`, skipped.slice(0, 8));
}

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('wordbooks ready');
