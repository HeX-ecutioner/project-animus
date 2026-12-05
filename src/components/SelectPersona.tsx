import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { PersonaID } from '../types';
import personaData from '../data/personas.json';
import memoriesData from '../data/memories.json';
import './styles/SelectPersona.css';

type PersonaProps = { onSelect: (persona: PersonaID) => void };

const ORDER = personaData.order as readonly PersonaID[], CONFIGS = personaData.personas;
const personaImg = (id: PersonaID) => new URL(CONFIGS[id].image, import.meta.url).href;

export function SelectPersona({ onSelect }: PersonaProps) {
  const [selected, setSelected] = useState<PersonaID>('professional'),
    [hovered, setHovered] = useState<PersonaID | null>(null),
    [confirming, setConfirming] = useState(false),
    timerRef = useRef<number | null>(null);

  const activeID = hovered ?? selected,
    active = CONFIGS[activeID],
    current = CONFIGS[selected];

  const navigate = useCallback((dir: 1 | -1) => {
    if (confirming) return;
    setSelected(prev => ORDER[(ORDER.indexOf(prev) + dir + ORDER.length) % ORDER.length]);
    setHovered(null);
  }, [confirming]);

  const confirm = useCallback((target: PersonaID = selected) => {
    if (confirming) return;
    setSelected(target);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onSelect(target);
    setConfirming(true);
    timerRef.current = window.setTimeout(() => onSelect(target), 1100);
  }, [confirming, onSelect, selected]);

  useEffect(() => () => { if (timerRef.current !== null) window.clearTimeout(timerRef.current) }, []);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirming) return;
      if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); navigate(-1); }
      else if (['ArrowRight', 'ArrowDown'].includes(e.key)) { e.preventDefault(); navigate(1); }
      else if (['Enter', ' '].includes(e.key)) { e.preventDefault(); confirm(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirm, confirming, navigate]);

  return (
    <motion.main className="persona-screen" style={{ '--accent': current.accent, '--soft': current.accentSoft, '--glow': current.glow } as CSSProperties}
      initial={{ opacity: 0, scale: 0.94, filter: 'blur(12px)', clipPath: 'inset(7% 5% 7% 5%)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
      transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}>
      <div className="backdrop" aria-hidden="true">
        <div className="ambient" /> <div className="grid" /> <div className="vignette" /> <div className="persona-scanlines" />
      </div>

      <header className="header">
        <div className="branding">
          <div className="badge"><span className="pulse" /><span>ANIMUS // ONLINE</span></div>
          <p className="tagline">Synchronize subject archetype profile</p>
        </div>
        <div className="telemetry">
          <span className="label">ACTIVE SELECTION</span>
          <span className="value" style={{ color: current.accent }}>{current.name.toUpperCase()}</span>
        </div>
      </header>

      <section className="persona-stage" aria-live="polite">
        <button type="button" className="nav-arrow left" aria-label="Previous persona" onClick={() => navigate(-1)} disabled={confirming}><span>‹</span></button>
        <div className="roster" aria-hidden="true">
          {ORDER.map(id => (<motion.img key={id} className="bg-image" src={personaImg(id)} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            animate={{ opacity: id === selected ? 1 : 0, scale: id === selected ? 1 : 1.02, filter: id === selected ? 'blur(0px) saturate(1)' : 'blur(2px) saturate(0.75)' }} />
          ))}
        </div>
        <button type="button" className="nav-arrow right" aria-label="Next persona" onClick={() => navigate(1)} disabled={confirming}><span>›</span></button>
      </section>

      <AnimatePresence mode="wait">
        {hovered && !confirming && (
          <motion.aside key={activeID} className="info-panel" style={{ '--accent': active.accent, '--glow': active.glow } as CSSProperties}
            onMouseEnter={() => setHovered(activeID)} onMouseLeave={() => setHovered(null)}
            initial={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <div className="panel-head">
              <div className="panel-tag"><span>SEQUENCE</span><strong style={{ color: active.accent }}>[PREVIEW]</strong></div>
              <h2>{active.name}</h2>
            </div>

            <div className="trait-list">
              {memoriesData[activeID].map((memory, idx) => (
                <motion.div key={memory.id} className="trait"
                  initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}>
                  <div className="trait-info"><span>0{idx + 1}</span><span>{memory.title}</span></div>
                  <div className="meter" aria-hidden="true"><div className="bar" style={{ backgroundColor: active.accent, boxShadow: `0 0 10px ${active.accent}` }} /></div>
                </motion.div>
              ))}
            </div>

            <button type="button" className="confirm-btn" style={{ borderColor: active.accent }} onClick={() => confirm(activeID)}>
              <span className="btn-bg" style={{ backgroundColor: active.accent }} />
              <span className="btn-text">CONFIRM SELECTION</span>
              <span className="btn-key">CLICK</span>
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="wheel-pill" onMouseLeave={() => setHovered(null)}>
        {ORDER.map(id => (
          <button key={id} type="button" className={`wheel-tab${id === selected ? ' active' : ''}`}
            style={{ '--tab-accent': CONFIGS[id].accent } as CSSProperties}
            onMouseEnter={() => !confirming && setHovered(id)}
            onClick={() => !confirming && (setSelected(id), setHovered(null))}>
            <span className="dot" /><span>{CONFIGS[id].name}</span>
          </button>
        ))}
      </div>

      <footer className="footer">
        <div className="hints">
          <span><kbd>←</kbd><kbd>→</kbd> NAVIGATE</span>
          <span><kbd>HOVER</kbd> PREVIEW</span>
          <span><kbd>CLICK</kbd> SELECT</span>
          <span><kbd>ENTER</kbd> SYNCHRONIZE</span>
        </div>
      </footer>

      <AnimatePresence>
        {confirming && (
          <motion.div className="confirm-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="flash" style={{ backgroundColor: current.accent }} />
            <motion.div className="confirm-modal" style={{ '--accent': current.accent } as CSSProperties}
              initial={{ scale: 0.92, opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ scale: 1, opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ scale: 0.95, opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
              <span className="bracket tl" /><span className="bracket tr" /><span className="bracket bl" /><span className="bracket br" />
              <div className="persona-scanlines" />
              <div className="glow" style={{ background: `radial-gradient(circle at 50% 50%, ${current.glow} 0%, transparent 70%)` }} />

              <div className="modal-head"><span className="pulse" /><span>ANIMUS // MEMORY SYNCHRONIZATION</span></div>
              <div className="modal-body">
                <span className="eyebrow">CONSTRUCTING ARCHETYPE</span>
                <h2 style={{ color: current.accent }}>{current.name.toUpperCase()}</h2>
              </div>
              <div className="meter-box">
                <div className="meter-info"><span>DNA INTEGRITY SYNC</span><strong style={{ color: current.accent }}>SYNCHRONIZING...</strong></div>
                <div className="track">
                  <div className="ticks" />
                  <motion.div className="fill" style={{ backgroundColor: current.accent, boxShadow: `0 0 16px ${current.accent}` }}
                    initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }} />
                </div>
              </div>
              <div className="modal-foot"><span>MEMORIES: 06 / 06</span><span>BUFFER: STABLE</span></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}