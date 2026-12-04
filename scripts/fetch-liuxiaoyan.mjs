/**
 * 拉取《刘晓艳行动》官方网页版到 public/liuxiaoyan-action
 * 含 speech/*.ogg 读音（从官方 Pages 并发下载）
 * 来源：https://gityuanbao.github.io/liuxiaoyan-action/
 *
 * 环境变量：
 * - FORCE=1 强制重下全部基础文件
 * - SKIP_SPEECH=1 跳过读音目录
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'public', 'liuxiaoyan-action');
const base = 'https://gityuanbao.github.io/liuxiaoyan-action';
const force = process.env.FORCE === '1';
const skipSpeech = process.env.SKIP_SPEECH === '1';
const speechConcurrency = Number(process.env.SPEECH_CONCURRENCY || 24);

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
  if (!force && fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    console.log('SKIP', file);
    return;
  }
  console.log('GET', file);
  const res = await fetch(`${base}/${file}`);
  if (!res.ok) throw new Error(`failed ${file}: ${res.status}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

function extractSpeechHashes(learningJs) {
  const m = learningJs.match(/var Di=\{(.*?)\};var S=null/);
  if (!m) throw new Error('Di speech map not found in learning.js');
  const hashes = new Set();
  for (const part of m[1].matchAll(/:"([a-f0-9]{16})"/g)) {
    hashes.add(part[1]);
  }
  return [...hashes];
}

async function mapPool(items, concurrency, worker) {
  let i = 0;
  const runners = Array.from({ length: concurrency }, async () => {
    while (i < items.length) {
      const idx = i++;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

async function fetchSpeech() {
  if (skipSpeech) {
    console.log('SKIP speech (SKIP_SPEECH=1)');
    return;
  }

  const dest = path.join(out, 'speech');
  fs.mkdirSync(dest, { recursive: true });
  const learningJs = fs.readFileSync(path.join(out, 'learning.js'), 'utf8');
  const hashes = extractSpeechHashes(learningJs);
  console.log(`speech hashes: ${hashes.length}`);

  let done = 0;
  let skipped = 0;
  let failed = 0;

  await mapPool(hashes, speechConcurrency, async (hash) => {
    const file = `${hash}.ogg`;
    const target = path.join(dest, file);
    if (!force && fs.existsSync(target) && fs.statSync(target).size > 800) {
      skipped++;
      done++;
      return;
    }
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(`${base}/speech/${file}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 800) throw new Error(`too small ${buf.length}`);
        fs.writeFileSync(target, buf);
        done++;
        if (done % 200 === 0) console.log(`speech progress ${done}/${hashes.length}`);
        return;
      } catch (err) {
        if (attempt === 3) {
          failed++;
          console.warn('FAIL', file, String(err.message || err));
        }
      }
    }
  });

  const count = fs.readdirSync(dest).filter((f) => f.endsWith('.ogg')).length;
  console.log(`speech -> ${count} ogg (skipped ${skipped}, failed ${failed})`);
  if (count < hashes.length * 0.95) {
    throw new Error(`speech incomplete: ${count}/${hashes.length}`);
  }
}

/**
 * 原作 WordSpeech 只认内置词表哈希；自定义词书大量词没有 ogg。
 * 补：英美拼写别名 + 浏览器 SpeechSynthesis 兜底；ogg 404 时也回退 TTS。
 */
function patchWordSpeech() {
  const learningPath = path.join(out, 'learning.js');
  let js = fs.readFileSync(learningPath, 'utf8');
  const marker = '/*zhishi-xiaojing-speech-fallback*/';
  if (js.includes(marker)) {
    console.log('WordSpeech already patched');
    return;
  }

  const start = js.indexOf('window.WordSpeech={speak(n,e){');
  const end = js.indexOf(',pause(n){', start);
  if (start < 0 || end < 0) {
    throw new Error('WordSpeech snippet not found; upstream learning.js changed');
  }

  const replacement = `${marker}window.WordSpeech={speak(n,e){this.stop(),ne++;let a=ne,raw=n.trim(),w=raw.toLowerCase(),alias={colour:"color",favourite:"favorite",centre:"center",metre:"meter",travelling:"traveling"},i=Di[w]||Di[alias[w]],tts=()=>{if(!window.speechSynthesis){C={active:!1,started:!1,id:e,error:"未找到这个词的读音。"};return}let u=new SpeechSynthesisUtterance(raw);u.lang="en-US",u.rate=.92,u.onstart=()=>{a===ne&&(C.started=!0)},u.onend=()=>{a===ne&&(C.active=!1)},u.onerror=()=>{a===ne&&(C.active=!1,C.error="读音播放失败。")},window.speechSynthesis.speak(u)};C={active:!0,started:!1,id:e,error:""};if(i){S=new Audio("speech/"+i+".ogg"),S.volume=.9,S.onplaying=()=>{a===ne&&(C.started=!0)},S.onended=()=>{a===ne&&(C.active=!1)},S.onerror=()=>{a===ne&&tts()},S.play().catch(()=>a===ne&&tts())}else tts()},stop(){ne++,window.speechSynthesis&&window.speechSynthesis.cancel(),S&&(S.pause(),S.removeAttribute("src"),S.load(),S=null),C.active=!1}`;

  js = js.slice(0, start) + replacement + js.slice(end);
  fs.writeFileSync(learningPath, js);
  console.log('patched WordSpeech (ogg + TTS fallback)');
}

fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(path.join(out, 'operator-art'), { recursive: true });
fs.writeFileSync(path.join(out, '.nojekyll'), '');

for (const file of files) {
  await download(file);
}

await fetchSpeech();
patchWordSpeech();

fs.writeFileSync(
  path.join(out, 'NOTICE.txt'),
  [
    '《刘晓艳行动》由 Git源宝团队制作。',
    '本目录为官方网页版资源的本地镜像，用于知识小径嵌入。',
    '源码：https://github.com/gityuanbao/liuxiaoyan-action',
    '版权：见上游 COPYRIGHT.md',
    '读音文件来自官方 Pages speech/；缺失词使用浏览器 SpeechSynthesis 兜底（知识小径补丁）。',
    '',
  ].join('\n'),
);

console.log('done ->', out);
