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

const personaImage = (id: PersonaID) => new URL(PERSONA_CONFIGS[id].image, import.meta.url).href;

export const SelectPersona = ({ onSelect }: PersonaProps) => {
  const [selected, setSelected] = useState<PersonaID>('professional'),
    [hovered, setHovered] = useState<PersonaID | null>(null),
    [confirming, setConfirming] = useState(false);

  const activePersonaID = hovered ?? selected;
  const activeConfig = PERSONA_CONFIGS[activePersonaID];
  const selectedConfig = PERSONA_CONFIGS[selected];
  const activeMemories = MEMORY_SEQUENCES[activePersonaID];
  const screenStyle = {
    '--persona-accent': selectedConfig.accent,
    '--persona-soft': selectedConfig.accentSoft,
    '--persona-glow': selectedConfig.glow
  } as CSSProperties;

  const navigate = useCallback((direction: 1 | -1) => {
    if (confirming) return;
    setSelected((current) => {
      const index = ORDER.indexOf(current);
      return ORDER[(index + direction + ORDER.length) % ORDER.length];
    });
    setHovered(null);
  }, [confirming]);

  const handleConfirm = useCallback(() => {
    if (confirming) return;
    setConfirming(true);
    window.setTimeout(() => onSelect(selected), 1100);
  }, [confirming, onSelect, selected]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (confirming) return;

      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        navigate(-1);
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        navigate(1);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleConfirm();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirming, handleConfirm, navigate]);

  return (
    <motion.main
      className="persona-screen"
      style={screenStyle}
      initial={{ opacity: 0, scale: 0.94, filter: 'blur(12px)', clipPath: 'inset(7% 5% 7% 5%)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
      transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Select Persona"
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
        <button
          className="persona-nav-arrow persona-nav-arrow--left"
          onClick={() => navigate(-1)}
          disabled={confirming}
          aria-label="Previous persona"
        >
          <span>‹</span>
        </button>

        <div className="persona-roster" aria-hidden="true">
          {ORDER.map((id) => {
            const isSelected = id === selected;
            return (
              <motion.img
                key={id}
                src={personaImage(id)}
                alt=""
                className="persona-background-image"
                animate={{
                  opacity: isSelected ? 1 : 0,
                  scale: isSelected ? 1 : 1.02,
                  filter: isSelected ? 'blur(0px) saturate(1)' : 'blur(2px) saturate(0.75)'
                }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              />
            );
          })}
        </div>

        <button
          className="persona-nav-arrow persona-nav-arrow--right"
          onClick={() => navigate(1)}
          disabled={confirming}
          aria-label="Next persona"
        >
          <span>›</span>
        </button>
      </section>

      <AnimatePresence mode="wait">
        {hovered && (
          <motion.aside
            key={activePersonaID}
            className="persona-info-panel"
            aria-label="Persona Characteristics"
            style={{
              '--persona-accent': activeConfig.accent,
              '--persona-glow': activeConfig.glow
            } as CSSProperties}
            initial={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="persona-info-panel__header">
              <div className="persona-info-panel__tag">
                <span>SEQUENCE</span>
                <span className="persona-info-panel__id" style={{ color: activeConfig.accent }}>
                  [PREVIEW]
                </span>
              </div>
              <h2 className="persona-info-panel__title">{activeConfig.name}</h2>
              <p className="persona-info-panel__desc">{activeConfig.subtitle}</p>
            </div>

            <div className="persona-info-panel__list">
              {activeMemories.map((memory, idx) => (
                <motion.div
                  className="persona-trait-row"
                  key={memory.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                >
                  <div className="persona-trait-row__info">
                    <span className="persona-trait-row__index">
                      0{idx + 1}
                    </span>
                    <span className="persona-trait-row__name">
                      {memory.title}
                    </span>
                  </div>

                  <div className="persona-trait-row__meter" aria-hidden="true">
                    <div
                      className="persona-trait-row__bar"
                      style={{
                        backgroundColor: activeConfig.accent,
                        boxShadow: `0 0 10px ${activeConfig.accent}`
                      }}
                    />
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
          const config = PERSONA_CONFIGS[id];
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
              style={{ '--tab-accent': config.accent } as CSSProperties}
            >
              <span className="persona-wheel-tab__indicator" />
              <span className="persona-wheel-tab__label">{config.name}</span>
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
            <div
              className="persona-confirm-overlay__flash"
              style={{ backgroundColor: selectedConfig.accent }}
            />
            <motion.div
              className="persona-confirm-modal"
              initial={{ scale: 0.9, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="persona-confirm-modal__telemetry">
                <span className="persona-confirm-modal__dot" style={{ backgroundColor: selectedConfig.accent }} />
                <span>SYNCHRONIZING MEMORIES</span>
              </div>
              <h2 className="persona-confirm-modal__name" style={{ color: selectedConfig.accent }}>
                {selectedConfig.name.toUpperCase()}
              </h2>
              <p className="persona-confirm-modal__subtitle">{selectedConfig.subtitle}</p>
              <div className="persona-confirm-modal__track">
                <motion.div
                  className="persona-confirm-modal__fill"
                  style={{ backgroundColor: selectedConfig.accent }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.05, ease: 'easeInOut' }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
};