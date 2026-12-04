import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { G3_WORDS } from '../data/vocab/books';
import { navigate } from '../lib/router';
import { SUBJECT_LABEL } from '../lib/stageData';
import { loadArchive } from '../lib/storage';
import type { StageId, VocabWord } from '../types';
import g7Json from '../data/vocab/g7.json';

function allWords(stageId: StageId): VocabWord[] {
  if (stageId === 'g3') return G3_WORDS;
  const units = g7Json as Record<string, { word: string; ipa: string; pos: string; zh: string }[]>;
  const list: VocabWord[] = [];
  for (const [unitStr, arr] of Object.entries(units)) {
    const unit = Number(unitStr);
    arr.forEach((w, idx) => {
      list.push({
        id: `g7-u${unit}-${idx}-${w.word}`,
        word: w.word,
        meaning: w.zh,
        unit,
        stageId: 'g7',
      });
    });
  }
  return list;
}

export function ArchivePage({ stageId }: { stageId: StageId }) {
  const [archive] = useState(() => loadArchive(stageId));
  const words = useMemo(() => allWords(stageId), [stageId]);
  const missed = words.filter((w) => archive.vocab.missedIds.includes(w.id));

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-5xl px-4 pb-10 pt-8">
        <button
          type="button"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--moss-deep)]"
          onClick={() => navigate({ name: 'stage', stageId })}
        >
          <ArrowLeft className="h-4 w-4" /> 回阶段页
        </button>

        <h1 className="brand-font text-3xl font-bold text-[var(--moss-deep)] md:text-4xl">本机档案</h1>
        <p className="mt-2 text-[rgba(20,32,28,0.72)]">数据只存在当前浏览器，不会上传。</p>

        <section className="trail-card mt-8 rounded-3xl p-6">
          <h2 className="text-xl font-bold">诊断历史</h2>
          <ul className="mt-3 space-y-3">
            {!archive.diagnoseHistory.length && (
              <li className="text-sm text-[rgba(20,32,28,0.6)]">还没有诊断记录。</li>
            )}
            {archive.diagnoseHistory.map((h) => (
              <li key={`${h.targetId}-${h.finishedAt}`} className="rounded-2xl bg-white/70 px-4 py-3">
                <div className="font-semibold">{h.targetName}</div>
                <div className="text-xs text-[rgba(20,32,28,0.55)]">
                  {new Date(h.finishedAt).toLocaleString()} · 薄弱点 {h.weakPoints.length}
                </div>
                {h.weakPoints.slice(0, 3).map((w) => (
                  <div key={w.topicId} className="mt-1 text-sm">
                    → {w.name}（{w.grade}年级 · {SUBJECT_LABEL[w.subject] || w.subject}）
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </section>

        <section className="trail-card mt-6 rounded-3xl p-6">
          <h2 className="text-xl font-bold">错题本</h2>
          <ul className="mt-3 space-y-3">
            {!archive.wrongBook.length && <li className="text-sm text-[rgba(20,32,28,0.6)]">暂无错题。</li>}
            {archive.wrongBook.slice(0, 40).map((w) => (
              <li key={`${w.questionId}-${w.at}`} className="rounded-2xl bg-white/70 px-4 py-3 text-sm">
                <div className="font-medium">{w.prompt}</div>
                <div className="mt-1 text-[rgba(20,32,28,0.65)]">参考答案：{w.answer}</div>
              </li>
            ))}
          </ul>
        </section>

        <section className="trail-card mt-6 rounded-3xl p-6">
          <h2 className="text-xl font-bold">错词复习列表</h2>
          <p className="mt-1 text-sm text-[rgba(20,32,28,0.6)]">
            今日进度 {archive.vocab.todayCount}/{archive.vocab.dailyGoal}
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {!missed.length && <li className="text-sm text-[rgba(20,32,28,0.6)]">暂无错词。</li>}
            {missed.map((w) => (
              <li key={w.id} className="rounded-xl bg-white/70 px-3 py-2 text-sm">
                <span className="font-semibold">{w.word}</span>
                <span className="text-[rgba(20,32,28,0.65)]"> · {w.meaning}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
