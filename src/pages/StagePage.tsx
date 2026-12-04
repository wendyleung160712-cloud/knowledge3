import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, BookOpenCheck, Crosshair, NotebookPen } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { navigate } from '../lib/router';
import { STAGE_LABEL, SUBJECT_LABEL, loadStagePack } from '../lib/stageData';
import type { StageId, StagePack } from '../types';

export function StagePage({ stageId }: { stageId: StageId }) {
  const [pack, setPack] = useState<StagePack | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    loadStagePack(stageId)
      .then((p) => {
        if (alive) setPack(p);
      })
      .catch(() => {
        if (alive) setError('阶段数据包加载失败');
      });
    return () => {
      alive = false;
    };
  }, [stageId]);

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-5xl px-4 pb-8 pt-8">
        <button
          type="button"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--moss-deep)]"
          onClick={() => navigate({ name: 'home' })}
        >
          <ArrowLeft className="h-4 w-4" /> 回知识小径
        </button>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="brand-font text-4xl font-bold text-[var(--moss-deep)] md:text-5xl"
        >
          {STAGE_LABEL[stageId]}
        </motion.h1>
        <p className="mt-3 max-w-2xl text-[rgba(20,32,28,0.75)]">
          两条路径并行：查漏顺着先修往回追；单词按闯关推进。标了「为后面铺路」的点，会衔接到下一学段。
        </p>

        {error && <p className="mt-6 text-[var(--clay)]">{error}</p>}

        {pack && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['知识点', pack.meta.topicCount],
              ['本年级核心', pack.meta.coreCount],
              ['铺路祖先', pack.meta.ancestorCount],
              ['题目', pack.meta.questionCount],
            ].map(([label, value]) => (
              <div key={String(label)} className="trail-card rounded-2xl px-4 py-3">
                <div className="text-xs tracking-wide text-[rgba(20,32,28,0.55)]">{label}</div>
                <div className="text-2xl font-bold text-[var(--ink)]">{value}</div>
              </div>
            ))}
          </div>
        )}

        {pack && (
          <p className="mt-4 text-sm text-[rgba(20,32,28,0.65)]">
            学科：{pack.meta.subjects.map((s) => SUBJECT_LABEL[s] || s).join(' · ')}
            {' · '}通向 {pack.meta.nextGrade} 年级铺路边 {pack.meta.pavingEdgeCount} 条
          </p>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            className="trail-card rounded-3xl p-6 text-left"
            onClick={() => navigate({ name: 'diagnose', stageId })}
          >
            <Crosshair className="mb-3 h-6 w-6 text-[var(--clay)]" />
            <h2 className="text-xl font-bold">查漏诊断</h2>
            <p className="mt-2 text-sm text-[rgba(20,32,28,0.7)]">
              选知识点，自适应出题；答错先换简单题，再沿先修回溯。
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            className="trail-card rounded-3xl p-6 text-left"
            onClick={() => navigate({ name: 'vocab', stageId })}
          >
            <BookOpenCheck className="mb-3 h-6 w-6 text-[var(--moss)]" />
            <h2 className="text-xl font-bold">单词行动</h2>
            <p className="mt-2 text-sm text-[rgba(20,32,28,0.7)]">
              刘晓艳行动原作；自动载入本阶段词书（三上 PEP / 沪教七上）并写入今日学习计划。
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            className="trail-card rounded-3xl p-6 text-left"
            onClick={() => navigate({ name: 'archive', stageId })}
          >
            <NotebookPen className="mb-3 h-6 w-6 text-[var(--sand)]" />
            <h2 className="text-xl font-bold">本机档案</h2>
            <p className="mt-2 text-sm text-[rgba(20,32,28,0.7)]">诊断历史、错题本与单词进度都存在这台浏览器。</p>
          </motion.button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
