import { useEffect, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, Maximize2, RefreshCw } from 'lucide-react';
import { assetUrl } from '../lib/assetUrl';
import { injectStageWordbook } from '../lib/liuxiaoyanInject';
import { navigate } from '../lib/router';
import type { StageId } from '../types';

const GAME_SRC = assetUrl('liuxiaoyan-action/index.html');

const PACKS: { id: StageId; label: string; short: string; json: string }[] = [
  { id: 'g3', label: '广州三上PEP', short: '三上', json: assetUrl('wordbooks/广州三年级-三上.json') },
  { id: 'g7', label: '沪教初一七上', short: '七上', json: assetUrl('wordbooks/广州初一-七上.json') },
];

export function VocabPage({ stageId }: { stageId: StageId }) {
  const [packId, setPackId] = useState<StageId>(stageId);
  const [ready, setReady] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const [status, setStatus] = useState('正在写入学习计划词书…');
  const [packName, setPackName] = useState('');
  const [packCount, setPackCount] = useState(0);
  const [error, setError] = useState('');

  const currentMeta = PACKS.find((p) => p.id === packId) || PACKS[0];

  const applyPack = async (id: StageId, reload = true) => {
    setReady(false);
    setError('');
    setStatus(`正在写入「${PACKS.find((p) => p.id === id)?.label}」…`);
    try {
      const pack = await injectStageWordbook(id);
      setPackId(id);
      setPackName(pack.name);
      setPackCount(pack.count);
      setStatus(`已写入「${pack.name}」${pack.count} 词，并设为今日学习计划。`);
      setReady(true);
      if (reload) setFrameKey((k) => k + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : '写入失败');
      setReady(true);
    }
  };

  useEffect(() => {
    void applyPack(stageId, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId]);

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#090e0d] text-[#f1f5ed]">
      <header className="z-10 flex flex-col gap-2 border-b border-[#2a3a30] bg-[#0b1511] px-3 py-2 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 text-[#bdf8cb]"
            onClick={() => navigate({ name: 'stage', stageId })}
          >
            <ArrowLeft className="h-4 w-4" /> 回阶段页
          </button>
          <div className="min-w-0 flex-1 text-center text-[11px] text-[#a3b7a9] md:text-sm">
            {error ? (
              <span className="text-[#ffad8c]">{error}</span>
            ) : (
              <>
                刘晓艳行动原作 · {status}
                {packName ? ` 学习中心应显示「${packName}」。` : ''}
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[#bdf8cb] hover:bg-white/5"
              onClick={() => void applyPack(packId, true)}
              title="重新写入当前词书并刷新游戏"
            >
              <RefreshCw className="h-3.5 w-3.5" /> 重载词书
            </button>
            <a
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[#bdf8cb] hover:bg-white/5"
              href={currentMeta.json}
              download
            >
              <Download className="h-3.5 w-3.5" /> 下载 JSON
              {packCount ? `（${packCount}）` : ''}
            </a>
            <a
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[#bdf8cb] hover:bg-white/5"
              href="https://github.com/gityuanbao/liuxiaoyan-action"
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink className="h-3.5 w-3.5" /> 源码
            </a>
            <a
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[#bdf8cb] hover:bg-white/5"
              href={GAME_SRC}
              target="_blank"
              rel="noreferrer"
            >
              <Maximize2 className="h-3.5 w-3.5" /> 单独全屏
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#849b8a]">学习计划词书：</span>
          {PACKS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                packId === p.id
                  ? 'bg-[#8effac] text-[#0a2012]'
                  : 'border border-[#4b7057] bg-[#18291e] text-[#d2f7dc]'
              }`}
              onClick={() => void applyPack(p.id, true)}
            >
              {p.label}
            </button>
          ))}
          <span className="text-[11px] text-[#849b8a]">
            原作同时只能挂一本自定义词书；点七上会切换过去并刷新。
          </span>
        </div>
      </header>

      {ready ? (
        <iframe
          key={`${packId}-${frameKey}`}
          title="刘晓艳行动"
          src={GAME_SRC}
          className="min-h-0 w-full flex-1 border-0"
          allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
          allowFullScreen
        />
      ) : (
        <div className="flex flex-1 items-center justify-center text-[#a3b7a9]">准备词书中…</div>
      )}
    </div>
  );
}
