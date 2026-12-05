import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import image from './assets/dancer.png';
import './styles/SecretLoading.css';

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
          window.clearInterval(interval); window.setTimeout(onComplete, 350);
        }
        return next;
      });
    }, reduced ? 40 : 55);

    return () => window.clearInterval(interval);
  }, [phase, onComplete]);
  const isCollapse = phase === 'collapse';

  return (
    <motion.main className="secret-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="secret-atmosphere" aria-hidden="true" />
      {phase !== 'repair' ? (
        <>
          <div className="hud" aria-hidden="true">
            <div className="hud-col">
              <span>&lt;REDACTED&gt; MEMORY // SEQUENCE UNKNOWN</span>
              <div className="status-badge">
                <span className="status-dot" />
                <span>DNA SYNC // OFFLINE</span>
              </div>
            </div>

            <div className="hud-col hud-right">
              <span>MEMORY CORRIDOR STATE // ACTIVE</span>
              <span className="signal">
                {SIGNAL_BARS.map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.1}s` }} />)}
              </span>
            </div>
          </div>

          <motion.section className="memory" transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
            animate={isCollapse ? { opacity: 0, scale: 1.08, filter: 'blur(14px)' } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}>
            <img className="dancer" src={image} alt="Dancer" />
            <div className="poem" aria-label="Poem">{POEM.map(line => <span key={line}>{line}</span>)}</div>
            <motion.div className="prompt" animate={{ opacity: isCollapse ? 0 : [0.45, 1, 0.45] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
              PRESS ENTER TO CONTINUE</motion.div>
          </motion.section>
        </>
      ) : (
        <section className="repair" aria-live="polite">
          <div className="repair-title">SYNCHRONIZATION INTERRUPTED</div>
          <div className="repair-divider" aria-hidden="true" />
          <div className="repair-row">MEMORY ACCESS RESTRICTED</div>
          <div className="repair-row muted">RESTORING ANIMUS LINK...</div>
          <div className="repair-row integrity"><span>MEMORY INTEGRITY</span><span>{progress}%</span></div>
          <div className="repair-track" aria-hidden="true">
            <motion.div className="repair-fill" initial={{ width: '0%' }} animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1, ease: 'linear' }} />
          </div>
        </section>
      )}
      <div className="secret-scanlines" aria-hidden="true" />
    </motion.main>
  );
}