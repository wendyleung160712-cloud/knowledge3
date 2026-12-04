/**
 * 从 cn-math-taxonomy 数据包裁剪三年级 / 初一阶段包。
 * 输入：tmp/taxonomy/data
 * 输出：public/data/stage-g3 、 public/data/stage-g7
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'tmp', 'taxonomy', 'data');

const SUBJECT_PRIORITY = new Set([
  'math',
  'chinese',
  'english',
  'science',
  'morality',
  'history',
  'geography',
  'biology',
]);

function subjectOf(topic) {
  if (topic.subject) return topic.subject;
  if (String(topic.id || '').startsWith('cnm')) return 'math';
  if (String(topic.id || '').startsWith('cnc')) return 'chinese';
  if (String(topic.id || '').startsWith('cne')) return 'english';
  if (String(topic.id || '').startsWith('cns')) return 'science';
  if (String(topic.id || '').startsWith('cnd')) return 'morality';
  if (String(topic.id || '').startsWith('cnh')) return 'history';
  if (String(topic.id || '').startsWith('cng')) return 'geography';
  if (String(topic.id || '').startsWith('cnb')) return 'biology';
  if (String(topic.id || '').startsWith('cnz')) return 'politics';
  if (String(topic.id || '').startsWith('cnp')) return 'physics';
  if (String(topic.id || '').startsWith('cnk')) return 'chemistry';
  return 'math';
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function buildStage({ id, label, coreGrade, nextGrade, ancestorDepth }) {
  const topics = readJson(path.join(srcDir, 'topics.json')).map((t) => ({
    ...t,
    subject: subjectOf(t),
  }));
  const deps = readJson(path.join(srcDir, 'dependencies.json'));

  const byId = new Map(topics.map((t) => [t.id, t]));
  const hardPrereq = new Map();
  const hardDependents = new Map();
  for (const d of deps) {
    if (d.strength && d.strength !== 'hard') continue;
    if (!hardPrereq.has(d.topicId)) hardPrereq.set(d.topicId, []);
    hardPrereq.get(d.topicId).push(d.prerequisiteId);
    if (!hardDependents.has(d.prerequisiteId)) hardDependents.set(d.prerequisiteId, []);
    hardDependents.get(d.prerequisiteId).push(d.topicId);
  }

  const seeds = topics.filter(
    (t) => Number(t.grade) === coreGrade && SUBJECT_PRIORITY.has(t.subject) && !t.external,
  );
  const included = new Set(seeds.map((t) => t.id));

  // 向上回溯 hard 先修祖先
  let frontier = [...included];
  for (let depth = 0; depth < ancestorDepth; depth += 1) {
    const next = [];
    for (const tid of frontier) {
      for (const pid of hardPrereq.get(tid) || []) {
        if (included.has(pid)) continue;
        const p = byId.get(pid);
        if (!p || p.external) continue;
        if (!SUBJECT_PRIORITY.has(p.subject)) continue;
        included.add(pid);
        next.push(pid);
      }
    }
    frontier = next;
    if (!frontier.length) break;
  }

  const pavingToNext = [];
  for (const tid of included) {
    for (const childId of hardDependents.get(tid) || []) {
      const child = byId.get(childId);
      if (!child || child.external) continue;
      if (Number(child.grade) === nextGrade) {
        pavingToNext.push({
          fromId: tid,
          toId: childId,
          toName: child.name,
          toGrade: child.grade,
        });
      }
    }
  }

  const stageTopics = [...included]
    .map((tid) => byId.get(tid))
    .filter(Boolean)
    .map((t) => ({
      id: t.id,
      name: t.name,
      subject: t.subject,
      domain: t.domain || '',
      grade: Number(t.grade),
      semester: t.semester || '',
      chapter: t.chapter || '',
      description: t.description || '',
      mastery_criteria: t.mastery_criteria || [],
      isCore: Number(t.grade) === coreGrade,
      pavesToNext: pavingToNext.filter((p) => p.fromId === t.id).map((p) => ({
        id: p.toId,
        name: p.toName,
        grade: p.toGrade,
      })),
    }));

  const stageDeps = deps.filter(
    (d) =>
      included.has(d.topicId) &&
      included.has(d.prerequisiteId) &&
      (!d.strength || d.strength === 'hard'),
  );

  const questionFiles = fs
    .readdirSync(path.join(srcDir, 'questions'))
    .filter((f) => f.endsWith('.json') && f !== 'index.json');

  const questions = [];
  for (const file of questionFiles) {
    const arr = readJson(path.join(srcDir, 'questions', file));
    if (!Array.isArray(arr)) continue;
    for (const q of arr) {
      if (included.has(q.topicId)) questions.push(q);
    }
  }

  const outDir = path.join(root, 'public', 'data', id);
  ensureDir(outDir);

  const meta = {
    id,
    label,
    coreGrade,
    nextGrade,
    topicCount: stageTopics.length,
    coreCount: stageTopics.filter((t) => t.isCore).length,
    ancestorCount: stageTopics.filter((t) => !t.isCore).length,
    depCount: stageDeps.length,
    questionCount: questions.length,
    pavingEdgeCount: pavingToNext.length,
    subjects: [...new Set(stageTopics.map((t) => t.subject))].sort(),
    source: 'cn-math-taxonomy v2026.11.27',
    license: 'CC BY-NC 4.0',
  };

  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2));
  fs.writeFileSync(path.join(outDir, 'topics.json'), JSON.stringify(stageTopics));
  fs.writeFileSync(path.join(outDir, 'dependencies.json'), JSON.stringify(stageDeps));
  fs.writeFileSync(path.join(outDir, 'questions.json'), JSON.stringify(questions));
  fs.writeFileSync(
    path.join(outDir, 'paving.json'),
    JSON.stringify({ edges: pavingToNext }, null, 2),
  );

  console.log(
    `[${id}] topics=${meta.topicCount} (core=${meta.coreCount}, ancestors=${meta.ancestorCount}) deps=${meta.depCount} questions=${meta.questionCount} paving=${meta.pavingEdgeCount}`,
  );
}

if (!fs.existsSync(path.join(srcDir, 'topics.json'))) {
  console.error('缺少 tmp/taxonomy/data，请先解压 cn-math-taxonomy 数据包');
  process.exit(1);
}

buildStage({
  id: 'stage-g3',
  label: '广州三年级知识游击战',
  coreGrade: 3,
  nextGrade: 4,
  ancestorDepth: 3,
});

buildStage({
  id: 'stage-g7',
  label: '广州初一知识游击战',
  coreGrade: 7,
  nextGrade: 8,
  ancestorDepth: 3,
});

console.log('done');
