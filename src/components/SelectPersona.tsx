import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import type { PersonaId } from '../types';
import './styles/SelectPersona.css';

type PersonaProps = {
  onSelect: (persona: PersonaId) => void;
};

const ORDER: readonly PersonaId[] = ['casual', 'professional', 'gamer'];

interface PersonaConfig {
  id: PersonaId;
  name: string;
  accent: string;
  accentSoft: string;
  glow: string;
  subtitle: string;
  items: readonly string[];
}

const PERSONA_CONFIGS: Record<PersonaId, PersonaConfig> = {
  casual: {
    id: 'casual',
    name: 'Casual',
    accent: '#f97316',
    accentSoft: 'rgba(249, 115, 22, 0.22)',
    glow: 'rgba(249, 115, 22, 0.45)',
    subtitle: 'The person behind the code.',
    items: [
      'The Person Behind the Code',
      'Music',
      'Movies',
      'Hobbies',
      'Exploration'
    ]
  },
  professional: {
    id: 'professional',
    name: 'Professional',
    accent: '#3b82f6',
    accentSoft: 'rgba(59, 130, 246, 0.22)',
    glow: 'rgba(59, 130, 246, 0.45)',
    subtitle: 'Building things that work.',
    items: [
      'Software Developer',
      'Code',
      'Systems',
      'AI',
      'Debugging'
    ]
  },
  gamer: {
    id: 'gamer',
    name: 'Gamer',
    accent: '#22c55e',
    accentSoft: 'rgba(34, 197, 94, 0.22)',
    glow: 'rgba(34, 197, 94, 0.45)',
    subtitle: 'Ready Player One.',
    items: [
      'Player 01',
      'Games',
      'Setup',
      'Projects',
      'Achievements'
    ]
  }
};

const imageFor = (id: PersonaId): string => {
  switch (id) {
    case 'casual':
      return new URL('../assets/archetypes/casual.png', import.meta.url).href;
    case 'professional':
      return new URL('../assets/archetypes/professional.png', import.meta.url).href;
    case 'gamer':
      return new URL('../assets/archetypes/gamer.png', import.meta.url).href;
  }
};

export const SelectPersona = ({ onSelect }: PersonaProps) => {
  const [selected, setSelected] = useState<PersonaId>('professional');
  const [hovered, setHovered] = useState<PersonaId | null>(null);
  const [confirming, setConfirming] = useState<boolean>(false);

  // Active persona being previewed (defaults to selected when no hover)
  const activePersonaId = hovered ?? selected;
  const activeConfig = PERSONA_CONFIGS[activePersonaId];
  const selectedConfig = PERSONA_CONFIGS[selected];

  const navigate = useCallback((direction: 1 | -1) => {
    if (confirming) return;
    setSelected((current) => {
      const index = ORDER.indexOf(current);
      const nextIndex = (index + direction + ORDER.length) % ORDER.length;
      return ORDER[nextIndex];
    });
    setHovered(null);
  }, [confirming]);

  const handleConfirm = useCallback(() => {
    if (confirming) return;
    setConfirming(true);
    // Short cinematic transition locking the selected persona
    window.setTimeout(() => {
      onSelect(selected);
    }, 1100);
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
      style={{
        '--persona-accent': selectedConfig.accent,
        '--persona-soft': selectedConfig.accentSoft,
        '--persona-glow': selectedConfig.glow
      } as React.CSSProperties}
      initial={{
        opacity: 0,
        scale: 0.94,
        filter: 'blur(12px)',
        clipPath: 'inset(7% 5% 7% 5%)'
      }}
      animate={{
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        clipPath: 'inset(0% 0% 0% 0%)'
      }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
      transition={{
        duration: 0.9,
        delay: 0.08,
        ease: [0.16, 1, 0.3, 1]
      }}
      aria-label="Select Persona"
    >
      {/* Cinematic GTA-style background atmosphere */}
      <div className="persona-screen__backdrop" aria-hidden="true">
        <div className="persona-screen__ambient" />
        <div className="persona-screen__grid" />
        <div className="persona-screen__vignette" />
        <div className="persona-screen__scanlines" />
      </div>

      {/* Top Animus / GTA telemetry header */}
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
          </div>
          <div className="persona-telemetry-item">
            <span className="persona-telemetry-label">ACTIVE SELECTION</span>
            <span className="persona-telemetry-val" style={{ color: selectedConfig.accent }}>
              {selectedConfig.name.toUpperCase()}
            </span>
          </div>
        </div>
      </header>

      {/* Main Character Selection Stage */}
      <section
        className="persona-stage"
        onMouseLeave={() => setHovered(null)}
        aria-live="polite"
      >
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
                src={imageFor(id)}
                alt=""
                className="persona-background-image"
                animate={{
                  opacity: isSelected ? 1 : 0,
                  scale: isSelected ? 1 : 1.02,
                  filter: isSelected
                    ? 'blur(0px) saturate(1)'
                    : 'blur(2px) saturate(0.75)',
                }}
                transition={{
                  duration: 0.8,
                  ease: [0.22, 1, 0.36, 1],
                }}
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
            key={activePersonaId}
            className="persona-info-panel"
            aria-label="Persona Characteristics"
            style={{
              '--persona-accent': activeConfig.accent,
              '--persona-glow': activeConfig.glow
            } as React.CSSProperties}
            initial={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="persona-info-panel__header">
              <div className="persona-info-panel__tag">
                <span>SPECIFICATION</span>
                <span className="persona-info-panel__id" style={{ color: activeConfig.accent }}>
                  [PREVIEW]
                </span>
              </div>
              <h2 className="persona-info-panel__title">{activeConfig.name}</h2>
              <p className="persona-info-panel__desc">{activeConfig.subtitle}</p>
            </div>

            <div className="persona-info-panel__list">
              {activeConfig.items.map((item, idx) => (
                <motion.div
                  className="persona-trait-row"
                  key={item}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                >
                  <div className="persona-trait-row__info">
                    <span className="persona-trait-row__index">0{idx + 1}</span>
                    <span className="persona-trait-row__name">{item}</span>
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

            <div
              className="persona-confirm-btn"
              style={{
                borderColor: activeConfig.accent,
                color: '#fff',
                cursor: 'default'
              }}
            >
              <span className="persona-confirm-btn__bg" style={{ backgroundColor: activeConfig.accent }} />
              <span className="persona-confirm-btn__text">CONFIRM SELECTION</span>
              <span className="persona-confirm-btn__key">CLICK</span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* GTA V-style character selector radial pill HUD at the bottom */}
      <div className="persona-wheel-pill" onMouseLeave={() => setHovered(null)}>
        {ORDER.map((id) => {
          const config = PERSONA_CONFIGS[id];
          const isSelected = id === selected;
          return (
            <button
              key={id}
              type="button"
              className={`persona-wheel-tab ${isSelected ? 'is-active' : ''}`}
              onMouseEnter={() => {
                if (!confirming) setHovered(id);
              }}
              onClick={() => {
                if (confirming) return;
                setSelected(id);
                setHovered(null);
              }}
              style={{
                '--tab-accent': config.accent
              } as React.CSSProperties}
            >
              <span className="persona-wheel-tab__indicator" />
              <span className="persona-wheel-tab__label">{config.name}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Footer Controls HUD */}
      <footer className="persona-footer">
        <div className="persona-footer__hints">
          <span className="persona-hint"><kbd>←</kbd><kbd>→</kbd> NAVIGATE</span>
          <span className="persona-hint"><kbd>HOVER</kbd> PREVIEW</span>
          <span className="persona-hint"><kbd>CLICK</kbd> SELECT</span>
          <span className="persona-hint"><kbd>ENTER</kbd> SYNCHRONIZE</span>
        </div>
      </footer>

      {/* Cinematic Confirmation Overlay */}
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
