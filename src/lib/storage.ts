import type { ArchiveState, StageId } from '../types';

const PREFIX = 'zhishi-xiaojing';

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function defaultArchive(): ArchiveState {
  return {
    diagnoseHistory: [],
    wrongBook: [],
    vocab: {
      missedIds: [],
      masteredIds: [],
      dailyGoal: 20,
      todayCount: 0,
      todayKey: todayKey(),
      roundSize: 10,
      attempts: [],
      operatorName: '干员·晓径',
    },
  };
}

function key(stageId: StageId) {
  return `${PREFIX}:archive:${stageId}`;
}

export function loadArchive(stageId: StageId): ArchiveState {
  try {
    const raw = localStorage.getItem(key(stageId));
    if (!raw) return defaultArchive();
    const parsed = JSON.parse(raw) as ArchiveState;
    if (parsed.vocab?.todayKey !== todayKey()) {
      parsed.vocab.todayKey = todayKey();
      parsed.vocab.todayCount = 0;
    }
    return {
      ...defaultArchive(),
      ...parsed,
      vocab: { ...defaultArchive().vocab, ...parsed.vocab },
    };
  } catch {
    return defaultArchive();
  }
}

export function saveArchive(stageId: StageId, state: ArchiveState) {
  localStorage.setItem(key(stageId), JSON.stringify(state));
}
