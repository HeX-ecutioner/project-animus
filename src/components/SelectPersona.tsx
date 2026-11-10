import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { PersonaID } from '../types';
import personaData from '../data/personas.json';
import memoriesData from '../data/memories.json';
import './styles/SelectPersona.css';

type PersonaProps = {
  onSelect: (persona: PersonaID) => void;
};

const ORDER = personaData.order as readonly PersonaID[],
  PERSONA_CONFIGS = personaData.personas,
  MEMORY_SEQUENCES = memoriesData;

const getPersonaImg = (id: PersonaID) => new URL(PERSONA_CONFIGS[id].image, import.meta.url).href;

export const SelectPersona = ({ onSelect }: PersonaProps) => {
  const [selected, setSelected] = useState<PersonaID>('professional');
  const [hovered, setHovered] = useState<PersonaID | null>(null);
  const [confirming, setConfirming] = useState(false);

  const activeID = hovered ?? selected;
  const activeConfig = PERSONA_CONFIGS[activeID];
  const selectedConfig = PERSONA_CONFIGS[selected];

  const navigate = useCallback((dir: 1 | -1) => {
    if (confirming) return;
    setSelected((prev) => ORDER[(ORDER.indexOf(prev) + dir + ORDER.length) % ORDER.length]);
    setHovered(null);
  }, [confirming]);

  const handleConfirm = useCallback(() => {
    if (confirming) return;
    setConfirming(true);
    setTimeout(() => onSelect(selected), 1100);
  }, [confirming, onSelect, selected]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (confirming) return;
      if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); navigate(-1); }
      else if (['ArrowRight', 'ArrowDown'].includes(e.key)) { e.preventDefault(); navigate(1); }
      else if (['Enter', ' '].includes(e.key)) { e.preventDefault(); handleConfirm(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirming, handleConfirm, navigate]);

  return (
    <motion.main
      className="persona-screen"
      style={{
        '--persona-accent': selectedConfig.accent,
        '--persona-soft': selectedConfig.accentSoft,
        '--persona-glow': selectedConfig.glow,
      } as CSSProperties}
      aria-label="Select Persona"
      initial={{ opacity: 0, scale: 0.94, filter: 'blur(12px)', clipPath: 'inset(7% 5% 7% 5%)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
      transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="persona-screen__backdrop" aria-hidden="true">
        <div className="persona-screen__ambient" />
        <div className="persona-screen__grid" />
        <div className="persona-screen__vignette" />
        <div className="persona-screen__scanlines" />
      </div>

      <header className="persona-header">
        <div className="persona-header__branding">
          <div className="persona-header__badge">
            <span className="persona-header__pulse" />
            <span className="persona-header__code">ANIMUS // ONLINE</span>
          </div>
          <p className="persona-header__tagline">Synchronize subject archetype profile</p>
        </div>

        <div className="persona-header__telemetry">
          <div className="persona-telemetry-item">
            <span className="persona-telemetry-label">ACTIVE SELECTION</span>
            <span className="persona-telemetry-val" style={{ color: selectedConfig.accent }}>
              {selectedConfig.name.toUpperCase()}
            </span>
          </div>
        </div>
      </header>

      <section className="persona-stage" onMouseLeave={() => setHovered(null)} aria-live="polite">
        <button className="persona-nav-arrow persona-nav-arrow--left" aria-label="Previous persona" onClick={() => navigate(-1)} disabled={confirming}>
          <span>‹</span>
        </button>

        <div className="persona-roster" aria-hidden="true">
          {ORDER.map((id) => (
            <motion.img
              key={id}
              className="persona-background-image"
              src={getPersonaImg(id)}
              animate={{
                opacity: id === selected ? 1 : 0,
                scale: id === selected ? 1 : 1.02,
                filter: id === selected ? 'blur(0px) saturate(1)' : 'blur(2px) saturate(0.75)'
              }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </div>

        <button className="persona-nav-arrow persona-nav-arrow--right" aria-label="Next persona" onClick={() => navigate(1)} disabled={confirming}>
          <span>›</span>
        </button>
      </section>

      <AnimatePresence mode="wait">
        {hovered && (
          <motion.aside
            key={activeID}
            className="persona-info-panel"
            aria-label="Persona Characteristics"
            style={{ '--persona-accent': activeConfig.accent, '--persona-glow': activeConfig.glow } as CSSProperties}
            initial={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="persona-info-panel__header">
              <div className="persona-info-panel__tag">
                <span>SEQUENCE</span>
                <span className="persona-info-panel__id" style={{ color: activeConfig.accent }}>[PREVIEW]</span>
              </div>
              <h2 className="persona-info-panel__title">{activeConfig.name}</h2>
              <p className="persona-info-panel__desc">{activeConfig.subtitle}</p>
            </div>

            <div className="persona-info-panel__list">
              {MEMORY_SEQUENCES[activeID].map((memory, idx) => (
                <motion.div
                  key={memory.id}
                  className="persona-trait-row"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="persona-trait-row__info">
                    <span className="persona-trait-row__index">0{idx + 1}</span>
                    <span className="persona-trait-row__name">{memory.title}</span>
                  </div>
                  <div className="persona-trait-row__meter" aria-hidden="true">
                    <div className="persona-trait-row__bar" style={{ backgroundColor: activeConfig.accent, boxShadow: `0 0 10px ${activeConfig.accent}` }} />
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="persona-confirm-btn" style={{ borderColor: activeConfig.accent }}>
              <span className="persona-confirm-btn__bg" style={{ backgroundColor: activeConfig.accent }} />
              <span className="persona-confirm-btn__text">CONFIRM SELECTION</span>
              <span className="persona-confirm-btn__key">CLICK</span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="persona-wheel-pill" onMouseLeave={() => setHovered(null)}>
        {ORDER.map((id) => {
          const isSelected = id === selected;
          return (
            <button
              key={id}
              type="button"
              className={`persona-wheel-tab ${isSelected ? 'is-active' : ''}`}
              onMouseEnter={() => !confirming && setHovered(id)}
              onClick={() => {
                if (confirming) return;
                setSelected(id);
                setHovered(null);
              }}
              style={{ '--tab-accent': PERSONA_CONFIGS[id].accent } as CSSProperties}
            >
              <span className="persona-wheel-tab__indicator" />
              <span className="persona-wheel-tab__label">{PERSONA_CONFIGS[id].name}</span>
            </button>
          );
        })}
      </div>

      <footer className="persona-footer">
        <div className="persona-footer__hints">
          <span className="persona-hint"><kbd>←</kbd><kbd>→</kbd> NAVIGATE</span>
          <span className="persona-hint"><kbd>HOVER</kbd> PREVIEW</span>
          <span className="persona-hint"><kbd>CLICK</kbd> SELECT</span>
          <span className="persona-hint"><kbd>ENTER</kbd> SYNCHRONIZE</span>
        </div>
      </footer>

      <AnimatePresence>
        {confirming && (
          <motion.div
            className="persona-confirm-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="persona-confirm-overlay__flash" style={{ backgroundColor: selectedConfig.accent }} />
            <motion.div
              className="persona-confirm-modal"
              style={{ '--modal-accent': selectedConfig.accent } as CSSProperties}
              initial={{ scale: 0.92, opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ scale: 1, opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ scale: 0.95, opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="persona-modal-bracket persona-modal-bracket--tl" />
              <span className="persona-modal-bracket persona-modal-bracket--tr" />
              <span className="persona-modal-bracket persona-modal-bracket--bl" />
              <span className="persona-modal-bracket persona-modal-bracket--br" />

              <div className="persona-confirm-modal__scanlines" />
              <div className="persona-confirm-modal__glow" style={{ background: `radial-gradient(circle at 50% 50%, ${selectedConfig.glow} 0%, transparent 70%)` }} />

              <div className="persona-confirm-modal__header">
                <div className="persona-confirm-modal__telemetry">
                  <span className="persona-confirm-modal__dot" style={{ backgroundColor: selectedConfig.accent }} />
                  <span>ANIMUS // MEMORY SYNCHRONIZATION</span>
                </div>
              </div>

              <div className="persona-confirm-modal__body">
                <span className="persona-confirm-modal__eyebrow">CONSTRUCTING ARCHETYPE</span>
                <h2 className="persona-confirm-modal__name" style={{ color: selectedConfig.accent }}>{selectedConfig.name.toUpperCase()}</h2>
                <p className="persona-confirm-modal__subtitle">{selectedConfig.subtitle}</p>
              </div>

              <div className="persona-confirm-modal__meter-section">
                <div className="persona-confirm-modal__meter-info">
                  <span>DNA INTEGRITY SYNC</span>
                  <span className="persona-confirm-modal__status" style={{ color: selectedConfig.accent }}>SYNCHRONIZING...</span>
                </div>
                <div className="persona-confirm-modal__track">
                  <div className="persona-confirm-modal__grid-ticks" />
                  <motion.div
                    className="persona-confirm-modal__fill"
                    style={{ backgroundColor: selectedConfig.accent, boxShadow: `0 0 16px ${selectedConfig.accent}` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>

              <div className="persona-confirm-modal__footer">
                <span>MEMORIES: 06 / 06</span>
                <span>BUFFER: STABLE</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
};