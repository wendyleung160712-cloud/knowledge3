import type { StageId } from '../types';
import { assetUrl, liuxiaoyanDirPath } from './assetUrl';

/** 与原作 learning.js 一致：pages 模式存档前缀 */
function storagePrefix(): string {
  // iframe pathname 形如 /knowledge3/liuxiaoyan-action/ 或 /liuxiaoyan-action/
  return `liuxiaoyan-action:pages:${liuxiaoyanDirPath()}:`;
}

function key(suffix: string): string {
  return `${storagePrefix()}${suffix}`;
}

export interface LxyaPack {
  stageId: StageId;
  name: string;
  count: number;
  customBook: {
    name: string;
    rows: [string, string, string, string, string][];
  };
}

function readJson<T>(k: string): T | null {
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** 把阶段词书写进刘晓艳行动的「自定义词书 + 今日学习计划」 */
export async function injectStageWordbook(stageId: StageId): Promise<{ name: string; count: number }> {
  const file = assetUrl(
    stageId === 'g3' ? 'wordbooks/广州三年级-三上.lxya.json' : 'wordbooks/广州初一-七上.lxya.json',
  );
  const pack = (await fetch(file).then((r) => {
    if (!r.ok) throw new Error('阶段词书加载失败');
    return r.json();
  })) as LxyaPack;

  const customKey = key('/learning.json.custom-book.json');
  const booksKey = key('/learning.json.books.json');
  const studyKey = key('/learning.json.study.json');

  // 自定义词书（原作优先读这个旁路文件）
  localStorage.setItem(customKey, JSON.stringify(pack.customBook));

  // 选中自定义词书
  localStorage.setItem(booksKey, JSON.stringify({ selected: 'custom', recall: false }));

  // 学习计划：今日计划 + 本词书
  const existingStudy = readJson<{
    version: number;
    settings: Record<string, unknown>;
    cards: Record<string, unknown>;
    days: Record<string, unknown>;
    evidence: Record<string, unknown>;
  }>(studyKey);

  const goal = Math.min(30, Math.max(10, Math.ceil(pack.count / 6)));
  const study = {
    version: 1,
    settings: {
      ...(existingStudy?.settings || {}),
      source: 'new',
      pos: 'all',
      chapter: 0,
      batch: 10,
      goal,
      recall: false,
      planMode: 'daily',
      answerMode: 'choose_meaning',
      difficulty: 'all',
      selectedBook: 'custom',
    },
    cards: existingStudy?.cards || {},
    days: existingStudy?.days || {},
    evidence: existingStudy?.evidence || {},
  };
  localStorage.setItem(studyKey, JSON.stringify(study));

  localStorage.setItem(
    'zhishi-xiaojing:lxya-active-pack',
    JSON.stringify({ stageId, name: pack.name, count: pack.count, at: new Date().toISOString() }),
  );

  return { name: pack.name, count: pack.count };
}
