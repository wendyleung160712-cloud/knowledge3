export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[rgba(42,69,56,0.18)] px-4 py-8 text-sm text-[rgba(20,32,28,0.72)]">
      <div className="mx-auto flex max-w-5xl flex-col gap-3">
        <p>
          知识点与题库来自{' '}
          <a
            className="underline decoration-[rgba(31,107,74,0.45)] underline-offset-2 hover:text-[var(--moss-deep)]"
            href="https://github.com/xiaoyang111222/cn-math-taxonomy"
            target="_blank"
            rel="noreferrer"
          >
            cn-math-taxonomy
          </a>
          （CC BY-NC 4.0，仅限非商业使用）。在线试用：{' '}
          <a
            className="underline decoration-[rgba(31,107,74,0.45)] underline-offset-2"
            href="https://math.pansgo.com/"
            target="_blank"
            rel="noreferrer"
          >
            math.pansgo.com
          </a>
          。
        </p>
        <p>
          单词行动嵌入{' '}
          <a
            className="underline decoration-[rgba(31,107,74,0.45)] underline-offset-2"
            href="https://github.com/gityuanbao/liuxiaoyan-action"
            target="_blank"
            rel="noreferrer"
          >
            《刘晓艳行动》
          </a>
          官方网页原作（Git源宝团队制作）。本站提供本地镜像与阶段词书导入，非官方发行渠道。
        </p>
      </div>
    </footer>
  );
}
