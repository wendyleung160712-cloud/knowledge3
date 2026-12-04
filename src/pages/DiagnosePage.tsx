import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { finalizeResult, startDiagnose, submitDiagnoseAnswer, type DiagnoseSession } from '../lib/diagnose';
import { navigate } from '../lib/router';
import { SUBJECT_LABEL, loadStagePack } from '../lib/stageData';
import { loadArchive, saveArchive } from '../lib/storage';
import type { StageId, StagePack, Topic } from '../types';

export function DiagnosePage({ stageId }: { stageId: StageId }) {
  const [pack, setPack] = useState<StagePack | null>(null);
  const [subject, setSubject] = useState('math');
  const [query, setQuery] = useState('');
  const [chapter, setChapter] = useState('');
  const [session, setSession] = useState<DiagnoseSession | null>(null);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    loadStagePack(stageId).then((p) => {
      setPack(p);
      setSubject(p.meta.subjects.includes('math') ? 'math' : p.meta.subjects[0]);
    });
  }, [stageId]);

  const topicsById = useMemo(() => {
    const m = new Map<string, Topic>();
    pack?.topics.forEach((t) => m.set(t.id, t));
    return m;
  }, [pack]);

  const filtered = useMemo(() => {
    if (!pack) return [];
    return pack.topics
      .filter((t) => t.subject === subject)
      .filter((t) => !chapter || t.chapter === chapter)
      .filter((t) => {
        if (!query.trim()) return true;
        const q = query.trim().toLowerCase();
        return (
          t.name.toLowerCase().includes(q) ||
          t.chapter.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(b.isCore) - Number(a.isCore) || a.grade - b.grade || a.name.localeCompare(b.name, 'zh'));
  }, [pack, subject, chapter, query]);

  const chapters = useMemo(() => {
    if (!pack) return [];
    return [...new Set(pack.topics.filter((t) => t.subject === subject).map((t) => t.chapter).filter(Boolean))];
  }, [pack, subject]);

  const begin = (topic: Topic) => {
    if (!pack) return;
    setFeedback('');
    setInput('');
    setSession(startDiagnose(topic, pack.questions));
  };

  const onSubmit = (selfPass?: boolean, forcedInput?: string) => {
    if (!session || !pack || !session.lastQuestion) return;
    const next = submitDiagnoseAnswer(
      session,
      forcedInput ?? input,
      topicsById,
      pack.dependencies,
      pack.questions,
      selfPass,
    );
    setSession(next);
    setInput('');

    if (next.pendingSelf) {
      setFeedback('这是自评题，请判断自己会不会。');
      return;
    }

    if (next.done) {
      const result = finalizeResult(next);
      const archive = loadArchive(stageId);
      archive.diagnoseHistory = [result, ...archive.diagnoseHistory].slice(0, 30);
      for (const qid of result.wrongQuestionIds) {
        const q = pack.questions.find((x) => x.id === qid);
        if (!q) continue;
        archive.wrongBook.unshift({
          questionId: q.id,
          topicId: q.topicId,
          prompt: q.prompt,
          answer: q.answer,
          at: result.finishedAt,
        });
      }
      archive.wrongBook = archive.wrongBook.slice(0, 200);
      saveArchive(stageId, archive);
      setFeedback(result.weakPoints.length ? '已定位薄弱根因，并写入本机档案。' : '目标点通过，没有发现更早的薄弱根因。');
      return;
    }

    setFeedback(next.current.id !== session.current.id ? `回溯到：${next.current.name}` : '继续作答');
  };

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

        <h1 className="brand-font text-3xl font-bold text-[var(--moss-deep)] md:text-4xl">查漏诊断</h1>
        <p className="mt-2 text-[rgba(20,32,28,0.72)]">先选知识点。答错会换更简单的题，还错就沿先修往回追。</p>

        {!session && pack && (
          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap gap-2">
              {pack.meta.subjects.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                    subject === s ? 'btn-primary' : 'bg-white/50 text-[var(--ink)]'
                  }`}
                  onClick={() => {
                    setSubject(s);
                    setChapter('');
                  }}
                >
                  {SUBJECT_LABEL[s] || s}
                </button>
              ))}
            </div>

            <div className="grid gap-3 md:grid-cols-[1fr_1fr]">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索知识点 / 章节"
                className="rounded-2xl border border-[rgba(42,69,56,0.2)] bg-white/70 px-4 py-3 outline-none ring-[var(--moss)] focus:ring-2"
              />
              <select
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="rounded-2xl border border-[rgba(42,69,56,0.2)] bg-white/70 px-4 py-3 outline-none"
              >
                <option value="">全部章节</option>
                {chapters.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-[52vh] space-y-2 overflow-auto pr-1">
              {filtered.slice(0, 120).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="trail-card flex w-full items-start justify-between gap-3 rounded-2xl px-4 py-3 text-left"
                  onClick={() => begin(t)}
                >
                  <div>
                    <div className="font-semibold text-[var(--ink)]">{t.name}</div>
                    <div className="mt-1 text-xs text-[rgba(20,32,28,0.6)]">
                      {t.grade}年级{t.semester} · {t.chapter || '未分章'}
                      {t.isCore ? '' : ' · 铺路祖先'}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {t.pavesToNext.length > 0 && (
                      <span className="rounded-full bg-[rgba(184,92,56,0.15)] px-2 py-0.5 text-[10px] font-semibold text-[var(--clay)]">
                        为后面铺路
                      </span>
                    )}
                    <span className="text-xs text-[var(--moss)]">开始</span>
                  </div>
                </button>
              ))}
              {!filtered.length && <p className="text-sm text-[rgba(20,32,28,0.6)]">没有匹配的知识点。</p>}
            </div>
          </div>
        )}

        {session && !session.done && session.lastQuestion && (
          <div className="trail-card mt-8 rounded-3xl p-6">
            <div className="text-sm text-[rgba(20,32,28,0.6)]">
              目标：{session.target.name} · 当前：{session.current.name}（{session.current.grade}年级）
            </div>
            <h2 className="mt-3 text-xl font-bold leading-relaxed">{session.lastQuestion.prompt}</h2>
            {session.lastQuestion.figure && (
              <div
                className="mt-4 overflow-auto rounded-xl bg-white/70 p-3"
                dangerouslySetInnerHTML={{ __html: session.lastQuestion.figure }}
              />
            )}

            {session.lastQuestion.type === 'choice' && session.lastQuestion.choices ? (
              <div className="mt-5 grid gap-2">
                {session.lastQuestion.choices.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    className="rounded-2xl border border-[rgba(42,69,56,0.18)] bg-white/80 px-4 py-3 text-left hover:border-[var(--moss)]"
                    onClick={() => onSubmit(undefined, c.key)}
                  >
                    <span className="mr-2 font-semibold text-[var(--moss)]">{c.key}.</span>
                    {session.lastQuestion?.hideChoiceText ? `选项 ${c.key}` : c.text}
                  </button>
                ))}
              </div>
            ) : session.pendingSelf ? (
              <div className="mt-5 flex gap-3">
                <button type="button" className="btn-primary rounded-full px-5 py-2.5" onClick={() => onSubmit(true)}>
                  我会
                </button>
                <button type="button" className="btn-accent rounded-full px-5 py-2.5" onClick={() => onSubmit(false)}>
                  我不会
                </button>
              </div>
            ) : (
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
                  placeholder="输入答案"
                  className="flex-1 rounded-2xl border border-[rgba(42,69,56,0.2)] bg-white/80 px-4 py-3 outline-none ring-[var(--moss)] focus:ring-2"
                />
                <button type="button" className="btn-primary rounded-full px-6 py-3 font-semibold" onClick={() => onSubmit()}>
                  提交
                </button>
              </div>
            )}
            {feedback && <p className="mt-4 text-sm text-[var(--moss-deep)]">{feedback}</p>}
          </div>
        )}

        {session?.done && (
          <div className="trail-card mt-8 rounded-3xl p-6">
            <h2 className="text-2xl font-bold text-[var(--moss-deep)]">诊断结果</h2>
            <p className="mt-2 text-[rgba(20,32,28,0.72)]">{feedback}</p>

            <h3 className="mt-6 font-semibold">薄弱根因（按年级从低到高）</h3>
            <ul className="mt-2 space-y-2">
              {finalizeResult(session).weakPoints.length === 0 && (
                <li className="text-sm text-[rgba(20,32,28,0.65)]">本次未定位到更早薄弱点。</li>
              )}
              {finalizeResult(session).weakPoints.map((w) => (
                <li key={w.topicId} className="rounded-xl bg-white/70 px-3 py-2 text-sm">
                  <span className="font-semibold">{w.name}</span>
                  <span className="text-[rgba(20,32,28,0.6)]">
                    {' '}
                    · {w.grade}年级 · {SUBJECT_LABEL[w.subject] || w.subject}
                  </span>
                  <div className="text-[rgba(20,32,28,0.65)]">{w.reason}</div>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn-primary rounded-full px-5 py-2.5" onClick={() => setSession(null)}>
                再测一个点
              </button>
              {session.target.subject === 'english' && (
                <button
                  type="button"
                  className="btn-accent rounded-full px-5 py-2.5"
                  onClick={() => navigate({ name: 'vocab', stageId })}
                >
                  去单词行动
                </button>
              )}
              <button
                type="button"
                className="rounded-full bg-white/70 px-5 py-2.5"
                onClick={() => navigate({ name: 'archive', stageId })}
              >
                看本机档案
              </button>
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
