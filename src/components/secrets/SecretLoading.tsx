import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import image from './assets/dancer.png';

type Phase = 'memory' | 'collapse' | 'repair';

const SIGNAL_BARS = Array.from({ length: 50 });
const POEM = [
  'A silver hymn soothes the eye, concealed within a visage.',
  'That turns the air still, and blooms with beaming rage.',
  'For it was you who tamed the beast, gave it life, and set it free.',
  "When darkness falls, and the light grows dim, you won't escape what's meant to be.",
];

export function SecretLoading({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<Phase>('memory'), [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase === 'memory') {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPhase('collapse'); }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }

    if (phase === 'collapse') {
      const timer = window.setTimeout(() => setPhase('repair'), 950);
      return () => window.clearTimeout(timer);
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const interval = window.setInterval(() => {
      setProgress(v => {
        const next = Math.min(100, v + (reduced ? 20 : 4));
        if (next === 100) {
          window.clearInterval(interval); window.setTimeout(onComplete, 150);
        }
        return next;
      });
    }, reduced ? 40 : 55);

    return () => window.clearInterval(interval);
  }, [phase, onComplete]);
  const isCollapse = phase === 'collapse';

  return (
    <motion.main className="fixed inset-0 z-9999 grid h-screen w-screen place-items-center overflow-hidden bg-[#020202] font-animus text-[#f4f1e9]"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.035),transparent_28%),radial-gradient(circle_at_50%_50%,transparent_42%,rgba(0,0,0,0.74)_100%)]"
        aria-hidden="true" />
      {phase !== 'repair' ? (
        <>
          <div className="pointer-events-none absolute top-[clamp(28px,5vh,54px)] right-[clamp(24px,3vw,56px)] left-[clamp(24px,3vw,56px)] z-2 flex justify-between"
            aria-hidden="true">
            <div className="flex flex-col gap-2.5 text-[10px] uppercase tracking-[0.2em] text-[#fffdf7]/30">
              <span>&lt;REDACTED&gt; MEMORY // SEQUENCE UNKNOWN</span>
              <div className="flex w-fit items-center gap-2.25 rounded-[3px] border border-white/16 bg-[#080808]/55 px-3.25 py-2.25 text-[9px] tracking-[0.18em] text-[#fffdf7]/58">
                <span className="h-2 w-2 rounded-full bg-[#d83b3b] shadow-[0_0_8px_rgba(216,59,59,0.8)] animate-status-pulse" />
                <span>DNA SYNC // OFFLINE</span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2.5 text-[10px] uppercase tracking-[0.2em] text-[#fffdf7]/30">
              <span>MEMORY CORRIDOR STATE // ACTIVE</span>
              <span className="flex h-2.5 items-end gap-0.75">
                {SIGNAL_BARS.map((_, i) => (
                  <i className="block h-2.5 w-0.5 origin-bottom transform-[scaleY(0.3)] bg-[#fffdf7]/42 animate-signal-wave"
                    key={i} style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </span>
            </div>
          </div>

          <motion.section className="relative z-1 flex w-[min(1100px,92vw)] flex-col items-center text-center"
            transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
            animate={isCollapse ? { opacity: 0, scale: 1.08, filter: 'blur(14px)' } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}>
            <img className="mt-12.5 mb-[clamp(46px,7vh,78px)] max-h-[min(280px,36vh)] max-w-[min(220px,42vw)] object-contain filter-[drop-shadow(0_0_8px_rgba(255,253,247,0.3))_drop-shadow(0_0_20px_rgba(255,253,247,0.16))]"
              src={image} />
            <div className="mt-15 flex w-max max-w-[94vw] flex-col items-center gap-6.25 whitespace-nowrap font-serif-poem text-[22px] italic leading-[1.45] tracking-[0.035em] text-[#fffdf7]/92">{POEM.map(line => <span key={line}>{line}</span>)}</div>
            <motion.div className="mt-17.5 text-[12px] tracking-[0.24em] text-[#fffdf7]/58"
              animate={{ opacity: isCollapse ? 0 : [0.45, 1, 0.45] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
              PRESS ENTER TO CONTINUE
            </motion.div>
          </motion.section>
        </>
      ) : (
        <section className="relative z-1 w-[min(880px,80vw)] text-[16px] uppercase tracking-wider text-[#bfeffa]/82" aria-live="polite">
          <div className="text-[#dcf8ff]/92">SYNCHRONIZATION INTERRUPTED</div>
          <div className="mt-6 mb-8.5 h-px bg-[linear-gradient(90deg,rgba(131,222,246,0),rgba(131,222,246,0.72),rgba(131,222,246,0))]" aria-hidden="true" />
          <div className="flex justify-between">MEMORY ACCESS RESTRICTED</div>
          <div className="mt-3 flex justify-between text-[#bfeffa]/58">RESTORING ANIMUS LINK...</div>
          <div className="mt-4.5 flex justify-between text-[#bfeffa]/56">
            <span>MEMORY INTEGRITY</span><span>{progress}%</span>
          </div>
          <div className="mt-2.5 h-0.5 bg-[#83def6]/12" aria-hidden="true">
            <motion.div className="h-full bg-[#adeffa]/82 shadow-[0_0_12px_rgba(105,221,247,0.62)]"
              initial={{ width: '0%' }} animate={{ width: `${progress}%` }} transition={{ duration: 0.1, ease: 'linear' }} />
          </div>
        </section>
      )}
      <div className="pointer-events-none absolute inset-0 z-2 opacity-[0.045] bg-[repeating-linear-gradient(0deg,transparent_0,transparent_3px,rgba(255,255,255,0.18)_4px)]"
        aria-hidden="true" />
    </motion.main>
  );
}