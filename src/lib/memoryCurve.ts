import type { VocabAttempt } from '../types';

export interface DayPoint {
  day: string;
  label: string;
  total: number;
  hit: number;
  rate: number;
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function labelOf(day: string): string {
  const [, m, d] = day.split('-');
  return `${Number(m)}/${Number(d)}`;
}

/** 最近 N 天命中率曲线 */
export function buildMemoryCurve(attempts: VocabAttempt[], days = 7): DayPoint[] {
  const now = new Date();
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    keys.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    );
  }

  const buckets = new Map<string, { total: number; hit: number }>();
  for (const k of keys) buckets.set(k, { total: 0, hit: 0 });

  for (const a of attempts) {
    const k = dayKey(a.at);
    const b = buckets.get(k);
    if (!b) continue;
    b.total += 1;
    if (a.ok) b.hit += 1;
  }

  return keys.map((day) => {
    const b = buckets.get(day)!;
    return {
      day,
      label: labelOf(day),
      total: b.total,
      hit: b.hit,
      rate: b.total ? Math.round((b.hit / b.total) * 100) : 0,
    };
  });
}
