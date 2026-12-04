import type { VocabMode, VocabWord } from '../types';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickRound(
  all: VocabWord[],
  size: number,
  preferMissedIds: string[],
): VocabWord[] {
  const missed = all.filter((w) => preferMissedIds.includes(w.id));
  const rest = all.filter((w) => !preferMissedIds.includes(w.id));
  const pool = [...shuffle(missed), ...shuffle(rest)];
  return pool.slice(0, Math.min(size, pool.length));
}

export function buildChoices(
  word: VocabWord,
  all: VocabWord[],
  mode: VocabMode,
): { key: string; label: string; correct: boolean }[] {
  if (mode === 'spell') return [];
  const distractors = shuffle(all.filter((w) => w.id !== word.id)).slice(0, 3);
  const options =
    mode === 'en2zh'
      ? [
          { key: 'A', label: word.meaning, correct: true },
          ...distractors.map((d, i) => ({
            key: String.fromCharCode(66 + i),
            label: d.meaning,
            correct: false,
          })),
        ]
      : [
          { key: 'A', label: word.word, correct: true },
          ...distractors.map((d, i) => ({
            key: String.fromCharCode(66 + i),
            label: d.word,
            correct: false,
          })),
        ];
  return shuffle(options).map((o, i) => ({ ...o, key: String.fromCharCode(65 + i) }));
}

export function checkSpell(input: string, word: string): boolean {
  return input.trim().toLowerCase().replace(/\s+/g, ' ') === word.trim().toLowerCase().replace(/\s+/g, ' ');
}
