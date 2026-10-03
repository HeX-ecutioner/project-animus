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
    subtitle: 'Player 01 — Ready.',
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
      return new URL('../assets/characters/character-casual.jpg', import.meta.url).href;
    case 'professional':
      return new URL('../assets/characters/character-professional.jpg', import.meta.url).href;
    case 'gamer':
      return new URL('../assets/characters/character-gamer.jpg', import.meta.url).href;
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
        '--persona-accent': activeConfig.accent,
        '--persona-soft': activeConfig.accentSoft,
        '--persona-glow': activeConfig.glow
      } as React.CSSProperties}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
      transition={{ duration: 0.55 }}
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
            <span className="persona-header__code">ANIMUS // 03-ARCHIVE</span>
          </div>
          <h1 className="persona-header__title">SELECT PERSONA</h1>
          <p className="persona-header__tagline">Synchronize subject archetype profile</p>
        </div>

        <div className="persona-header__telemetry">
          <div className="persona-telemetry-item">
            <span className="persona-telemetry-label">SYSTEM</span>
            <span className="persona-telemetry-val">READY</span>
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

        <div className="persona-roster">
          {ORDER.map((id, index) => {
            const config = PERSONA_CONFIGS[id];
            const isSelected = id === selected;
            const isHovered = id === hovered;
            const isPreviewDominant = id === activePersonaId;

            return (
              <motion.button
                key={id}
                type="button"
                className={`persona-card ${isSelected ? 'is-selected' : ''} ${isHovered ? 'is-hovered' : ''}`}
                onClick={() => {
                  if (confirming) return;
                  if (isSelected) {
                    handleConfirm();
                  } else {
                    setSelected(id);
                    setHovered(null);
                  }
                }}
                onMouseEnter={() => {
                  if (!confirming) setHovered(id);
                }}
                animate={{
                  scale: isPreviewDominant ? 1.05 : 0.86,
                  y: isPreviewDominant ? -12 : 8,
                  opacity: isPreviewDominant ? 1 : 0.44,
                  filter: isPreviewDominant
                    ? 'grayscale(0%) contrast(1.08) brightness(1)'
                    : 'grayscale(65%) contrast(0.9) brightness(0.65)'
                }}
                transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                style={{
                  '--card-accent': config.accent,
                  '--card-glow': config.glow
                } as React.CSSProperties}
                aria-pressed={isSelected}
                disabled={confirming}
              >
                {/* Character portrait */}
                <img
                  src={imageFor(id)}
                  alt={`Persona ${config.name}`}
                  className="persona-card__image"
                />

                {/* Shading, scanlines, and edge highlights */}
                <div className="persona-card__gradient" />
                <div className="persona-card__border" />

                {/* Top Badge: Selection Status */}
                <div className="persona-card__top-badge">
                  {isSelected ? (
                    <span className="persona-badge is-active">
                      <span className="persona-badge__dot" />
                      SELECTED
                    </span>
                  ) : isHovered ? (
                    <span className="persona-badge is-preview">PREVIEW</span>
                  ) : (
                    <span className="persona-badge is-idle">0{index + 1}</span>
                  )}
                </div>

                {/* Bottom Card Identity Info */}
                <div className="persona-card__details">
                  <div className="persona-card__index-tag">ARCHETYPE 0{index + 1}</div>
                  <strong className="persona-card__name">{config.name.toUpperCase()}</strong>
                  <span className="persona-card__subtitle">{config.subtitle}</span>
                </div>
              </motion.button>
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

      {/* GTA V-inspired Persona Info / Stat Panel */}
      <aside className="persona-info-panel" aria-label="Persona Characteristics">
        <div className="persona-info-panel__header">
          <div className="persona-info-panel__tag">
            <span>SPECIFICATION</span>
            <span className="persona-info-panel__id" style={{ color: activeConfig.accent }}>
              [{activeConfig.name.toUpperCase()}]
            </span>
          </div>
          <h2 className="persona-info-panel__title">{activeConfig.name}</h2>
          <p className="persona-info-panel__desc">{activeConfig.subtitle}</p>
        </div>

        <div className="persona-info-panel__list">
          {activeConfig.items.map((item, idx) => (
            <div className="persona-trait-row" key={item}>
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
            </div>
          ))}
        </div>

        {/* Mouse direct confirmation button */}
        <button
          type="button"
          onClick={handleConfirm}
          disabled={confirming}
          className="persona-confirm-btn"
          style={{
            borderColor: selectedConfig.accent,
            color: '#fff'
          }}
        >
          <span className="persona-confirm-btn__bg" style={{ backgroundColor: selectedConfig.accent }} />
          <span className="persona-confirm-btn__text">CONFIRM {selectedConfig.name.toUpperCase()}</span>
          <span className="persona-confirm-btn__key">↵ ENTER</span>
        </button>
      </aside>

      {/* GTA V-style character selector radial pill HUD at the bottom */}
      <div className="persona-wheel-pill">
        {ORDER.map((id) => {
          const config = PERSONA_CONFIGS[id];
          const isSelected = id === selected;
          return (
            <button
              key={id}
              type="button"
              className={`persona-wheel-tab ${isSelected ? 'is-active' : ''}`}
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
          <span className="persona-hint"><kbd>ENTER</kbd> CONFIRM</span>
        </div>
        <div className="persona-footer__progress">
          PERSONA {String(ORDER.indexOf(selected) + 1).padStart(2, '0')} / 03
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
                <span>SYNCHRONIZING ANIMUS ARCHIVE</span>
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
