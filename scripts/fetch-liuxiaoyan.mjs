/**
 * 拉取《刘晓艳行动》官方网页版到 public/liuxiaoyan-action
 * 来源：https://gityuanbao.github.io/liuxiaoyan-action/
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'public', 'liuxiaoyan-action');
const base = 'https://gityuanbao.github.io/liuxiaoyan-action';

const files = [
  'index.html',
  'index.js',
  'learning.js',
  'release.json',
  'index.icon.png',
  'index.png',
  'index.apple-touch-icon.png',
  'wordmark.png',
  'index.audio.worklet.js',
  'index.audio.position.worklet.js',
  'wasm.afc6a3d4c975b539.data',
  'data.03c593d240fe1321.data',
  'operator-art/operator-01.b34545ee9278c33c.jpg',
  'operator-art/operator-02.735d632f94d24648.jpg',
  'operator-art/operator-03.05acdafef63a6f6d.jpg',
  'operator-art/operator-04.e590f08634cac1a5.jpg',
  'operator-art/operator-05.07e9f6187ffdc7b7.jpg',
  'operator-art/operator-06.15182fa7a335ed93.jpg',
  'operator-art/operator-07.5cdddff47902a3e1.jpg',
];

async function download(file) {
  const dest = path.join(out, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  console.log('GET', file);
  const res = await fetch(`${base}/${file}`);
  if (!res.ok) throw new Error(`failed ${file}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(path.join(out, 'operator-art'), { recursive: true });
fs.writeFileSync(path.join(out, '.nojekyll'), '');

for (const file of files) {
  await download(file);
}

fs.writeFileSync(
  path.join(out, 'NOTICE.txt'),
  [
    '《刘晓艳行动》由 Git源宝团队制作。',
    '本目录为官方网页版资源的本地镜像，用于知识小径嵌入。',
    '源码：https://github.com/gityuanbao/liuxiaoyan-action',
    '版权：见上游 COPYRIGHT.md',
    '',
  ].join('\n'),
);

console.log('done ->', out);
