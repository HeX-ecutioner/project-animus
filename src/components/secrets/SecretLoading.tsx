import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import dancerAsset from './assets/dancer.png';
import './styles/SecretLoading.css';

type SecretLoadingProps = {
  onComplete: () => void;
};
type Phase = 'memory' | 'collapse' | 'repair';

const SIGNAL_BARS = Array.from({ length: 50 }); // No. of signal bars to render

export function SecretLoading({ onComplete }: SecretLoadingProps) {
  const [phase, setPhase] = useState<Phase>('memory'),
    [repairProgress, setRepairProgress] = useState(0);

  useEffect(() => {
    if (phase !== 'memory') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setPhase('collapse');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'collapse') return;

    const timer = window.setTimeout(() => {
      setPhase('repair');
    }, 950);

    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'repair') return;

    setRepairProgress(0);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)',).matches;
    const timer = window.setInterval(() => {
      setRepairProgress((value) => {
        const next = Math.min(100, value + (reducedMotion ? 20 : 4));
        if (next === 100) window.clearInterval(timer);
        return next;
      });
    }, reducedMotion ? 40 : 55);

    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'repair' || repairProgress < 100) return;
    const timer = window.setTimeout(onComplete, 350);
    return () => window.clearTimeout(timer);
  }, [onComplete, phase, repairProgress]);

  const isCollapse = phase === 'collapse', isMemory = phase !== 'repair';
  return (
    <motion.main
      className={`animus-loading--secret secret-phase-${phase}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      aria-label="Restricted Animus memory"
    >
      <div className="secret-atmosphere" aria-hidden="true" />

      {isMemory ? (
        <>
          <div className="secret-memory__hud" aria-hidden="true">
            <div className="secret-memory__left">
              <span className="secret-memory__context">
                &lt;REDACTED&gt; MEMORY // SEQUENCE UNKNOWN
              </span>

              <div className="secret-memory__status">
                <span className="secret-memory__status-dot" />
                <span>DNA SYNC // OFFLINE</span>
              </div>
            </div>

            <div className="secret-memory__right">
              <span>MEMORY CORRIDOR STATE // ACTIVE</span>

              <span className="secret-memory__signal">
                {SIGNAL_BARS.map((_, index) => (
                  <i
                    key={index}
                    style={{ animationDelay: `${index * 0.10}s` }} // Stagger the animation of each bar
                  />
                ))}
              </span>
            </div>
          </div>

          <motion.section
            className="secret-memory"
            animate={
              isCollapse
                ? {
                  opacity: 0,
                  scale: 1.08,
                  filter: 'blur(14px)',
                }
                : {
                  opacity: 1,
                  scale: 1,
                  filter: 'blur(0px)',
                }
            }
            transition={{
              duration: 0.85,
              ease: [0.76, 0, 0.24, 1],
            }}
          >
            <div className="secret-dancer" aria-label="Dancer">
              <img src={dancerAsset} alt="" />
            </div>

            <div className="secret-poem" aria-label="Poem">
              <span>A silver hymn soothes the eye, concealed within a visage.</span>
              <span>That turns the air still, and blooms with beaming rage.</span>
              <span>For it was you who tamed the beast, gave it life, and set it free.</span>
              <span>When darkness falls, and the light grows dim, you won't escape what's meant to be.</span>
            </div>

            <motion.div
              className="secret-prompt"
              animate={{
                opacity: isCollapse ? 0 : [0.45, 1, 0.45],
              }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              PRESS ENTER TO CONTINUE
            </motion.div>
          </motion.section>
        </>
      ) : (
        <section className="secret-repair" aria-live="polite">
          <div className="secret-repair__eyebrow">SYNCHRONIZATION INTERRUPTED</div>

          <div className="secret-repair__line" aria-hidden="true" />

          <div className="secret-repair__status">
            MEMORY ACCESS RESTRICTED
          </div>

          <div className="secret-repair__status">
            RESTORING ANIMUS LINK...
          </div>

          <div className="secret-repair__integrity">
            <span>MEMORY INTEGRITY</span>
            <span>{repairProgress}%</span>
          </div>

          <div className="secret-repair__track" aria-hidden="true">
            <motion.div
              className="secret-repair__fill"
              initial={{ width: '0%' }}
              animate={{ width: `${repairProgress}%` }}
              transition={{
                duration: 0.1,
                ease: 'linear',
              }}
            />
          </div>
        </section>
      )}

      <div className="secret-scanlines" aria-hidden="true" />
    </motion.main>
  );
}