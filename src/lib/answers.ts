import type { Question } from '../types';

function normalizeNumericToken(raw: string): string {
  let s = raw.trim().replace(/\s+/g, '');
  s = s.replace(/．/g, '.').replace(/／/g, '/');
  if (/^-?\d+\.\d+$/.test(s)) {
    const n = Number(s);
    if (Number.isFinite(n)) return String(n);
  }
  return s;
}

function splitMulti(answer: string): string[] {
  return answer
    .split(/[，,;；]/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map(normalizeNumericToken);
}

export function normalizeText(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function checkAnswer(question: Question, userInput: string): boolean | 'self' {
  if (question.type === 'self') return 'self';

  if (question.type === 'choice') {
    const input = userInput.trim().toUpperCase();
    const answer = String(question.answer || '').trim();
    if (/^[A-D]$/i.test(answer)) {
      return input === answer.toUpperCase();
    }
    // 有些题 answer 是选项文字
    const choice = (question.choices || []).find((c) => c.key.toUpperCase() === input);
    if (!choice) return false;
    return normalizeText(choice.text) === normalizeText(answer) || choice.key.toUpperCase() === answer.toUpperCase();
  }

  const accepts = [question.answer, ...(question.accept || [])]
    .flatMap((a) => splitMulti(String(a)))
    .map((a) => normalizeText(a));

  const userParts = splitMulti(userInput).map((a) => normalizeText(a));
  if (!userParts.length) return false;

  if (question.type === 'numeric') {
    if (userParts.length !== accepts.length && !String(question.answer).includes('，') && !String(question.answer).includes(',')) {
      // 单值
      return accepts.includes(userParts[0]);
    }
    if ((question as { unordered?: boolean }).unordered) {
      const a = [...accepts].sort().join('|');
      const b = [...userParts].sort().join('|');
      return a === b;
    }
    return accepts.join('|') === userParts.join('|') || accepts.includes(userParts.join(''));
  }

  // short
  return accepts.includes(normalizeText(userInput));
}

export function difficultyRank(d: string): number {
  if (d === 'basic') return 0;
  if (d === 'standard') return 1;
  if (d === 'advanced') return 2;
  return 3;
}
