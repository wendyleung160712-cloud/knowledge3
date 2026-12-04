import type { StageId, StagePack } from '../types';
import { assetUrl } from './assetUrl';

const cache = new Map<StageId, StagePack>();

const STAGE_PATH: Record<StageId, string> = {
  g3: 'data/stage-g3',
  g7: 'data/stage-g7',
};

export async function loadStagePack(stageId: StageId): Promise<StagePack> {
  const hit = cache.get(stageId);
  if (hit) return hit;

  const base = assetUrl(STAGE_PATH[stageId]);
  const [meta, topics, dependencies, questions] = await Promise.all([
    fetch(`${base}/meta.json`).then((r) => r.json()),
    fetch(`${base}/topics.json`).then((r) => r.json()),
    fetch(`${base}/dependencies.json`).then((r) => r.json()),
    fetch(`${base}/questions.json`).then((r) => r.json()),
  ]);

  const pack: StagePack = { meta, topics, dependencies, questions };
  cache.set(stageId, pack);
  return pack;
}

export const STAGE_LABEL: Record<StageId, string> = {
  g3: '广州三年级知识游击战',
  g7: '广州初一知识游击战',
};

export const SUBJECT_LABEL: Record<string, string> = {
  math: '数学',
  chinese: '语文',
  english: '英语',
  science: '科学',
  morality: '道法',
  history: '历史',
  geography: '地理',
  biology: '生物',
  physics: '物理',
  chemistry: '化学',
  politics: '思想政治',
};
