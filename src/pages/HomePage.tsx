import { motion } from 'motion/react';
import { Compass, Map, Swords } from 'lucide-react';
import { navigate } from '../lib/router';
import { SiteFooter } from '../components/SiteFooter';

export function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-[rgba(184,92,56,0.18)] blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-10 h-80 w-80 rounded-full bg-[rgba(31,107,74,0.2)] blur-3xl" />

      <main className="relative mx-auto flex min-h-[100svh] max-w-5xl flex-col justify-center px-4 pb-10 pt-16">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-3 inline-flex items-center gap-2 text-sm font-medium tracking-[0.18em] text-[var(--moss)]"
        >
          <Compass className="h-4 w-4" />
          GUANGZHOU LEARNING TRAIL
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="brand-font text-[clamp(3.2rem,12vw,6.4rem)] font-bold leading-[0.92] tracking-tight text-[var(--moss-deep)]"
        >
          知识小径
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="mt-5 max-w-xl text-lg text-[rgba(20,32,28,0.78)]"
        >
          先找到真正没学会的那一步，再把单词练成闯关。首期只开广州三年级与初一两条游击战线，知识点按先修关系为后面铺路。
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mt-10 flex flex-wrap gap-3"
        >
          <button
            type="button"
            className="btn-primary rounded-full px-6 py-3 text-base font-semibold shadow-lg shadow-[rgba(15,61,44,0.25)]"
            onClick={() => navigate({ name: 'stage', stageId: 'g3' })}
          >
            进入三年级游击战
          </button>
          <button
            type="button"
            className="btn-accent rounded-full px-6 py-3 text-base font-semibold shadow-lg shadow-[rgba(143,61,34,0.22)]"
            onClick={() => navigate({ name: 'stage', stageId: 'g7' })}
          >
            进入初一游击战
          </button>
        </motion.div>

        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            className="trail-card rounded-3xl p-6 text-left"
            onClick={() => navigate({ name: 'stage', stageId: 'g3' })}
          >
            <div className="mb-3 flex items-center gap-2 text-[var(--moss)]">
              <Map className="h-5 w-5" />
              <span className="text-sm font-semibold tracking-wide">STAGE 03</span>
            </div>
            <h2 className="text-2xl font-bold text-[var(--ink)]">广州三年级知识游击战</h2>
            <p className="mt-2 text-[rgba(20,32,28,0.72)]">
              数学 / 语文 / 英语查漏，叠上三上 PEP 单词行动。含一二年级先修铺路。
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            className="trail-card rounded-3xl p-6 text-left"
            onClick={() => navigate({ name: 'stage', stageId: 'g7' })}
          >
            <div className="mb-3 flex items-center gap-2 text-[var(--clay)]">
              <Swords className="h-5 w-5" />
              <span className="text-sm font-semibold tracking-wide">STAGE 07</span>
            </div>
            <h2 className="text-2xl font-bold text-[var(--ink)]">广州初一知识游击战</h2>
            <p className="mt-2 text-[rgba(20,32,28,0.72)]">
              七上知识点自适应回溯，单词用沪教牛津七上词表闯关，向前铺到八上。
            </p>
          </motion.button>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
