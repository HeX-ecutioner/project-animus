import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePersona } from '../context';
import type { PersonaID } from '../types';
import personaData from '../data/personas.json';
import './styles/Shifter.css';

const PERSONAS = personaData.order as readonly PersonaID[];
const SWITCH_DELAY = 300;

type ShifterState = 'closed' | 'open' | 'switching';

const personaImage = (id: PersonaID) =>
  new URL(personaData.personas[id].image, import.meta.url).href;

export function Shifter() {
  const { activePersona, selectPersona, setShifterActive } = usePersona();
  const [state, setState] = useState<ShifterState>('closed');
  const [focusedPersona, setFocusedPersona] = useState<PersonaID | null>(null);
  const [targetPersona, setTargetPersona] = useState<PersonaID | null>(null);
  const [warningText, setWarningText] = useState<string | null>(null);
  const switchTimer = useRef<number | null>(null);

  useEffect(() => {
    setShifterActive(state !== 'closed');
    return () => setShifterActive(false);
  }, [setShifterActive, state]);

  useEffect(() => {
    return () => {
      if (switchTimer.current !== null) {
        window.clearTimeout(switchTimer.current);
      }
    };
  }, []);

  const moveFocus = useCallback(
    (direction: 1 | -1) => {
      const current = focusedPersona ?? activePersona;
      if (!current) return;
      const index = PERSONAS.indexOf(current);
      setFocusedPersona(PERSONAS[(index + direction + PERSONAS.length) % PERSONAS.length]);
      setWarningText(null);
    },
    [activePersona, focusedPersona]
  );

  const commitSwitch = useCallback(
    (persona: PersonaID) => {
      if (state === 'switching') return;

      if (persona === activePersona) {
        setState('closed');
        setFocusedPersona(null);
        setTargetPersona(null);
        setWarningText(null);
        return;
      }

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        selectPersona(persona);
        setState('closed');
        setFocusedPersona(null);
        setTargetPersona(null);
        setWarningText(null);
        return;
      }

      setFocusedPersona(persona);
      setTargetPersona(persona);
      setState('switching');

      switchTimer.current = window.setTimeout(() => {
        selectPersona(persona);
        setState('closed');
        setFocusedPersona(null);
        setTargetPersona(null);
        setWarningText(null);
        switchTimer.current = null;
      }, SWITCH_DELAY);
    },
    [activePersona, selectPersona, state]
  );

  useEffect(() => {
    const isTyping = (target: HTMLElement | null) => {
      if (!target) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable ||
        Boolean(target.closest?.('[contenteditable="true"]'))
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target as HTMLElement | null)) return;

      if (e.key === 'Shift') {
        if (state === 'closed') {
          setState('open');
          setFocusedPersona(activePersona);
          setWarningText(null);
        }
        return;
      }

      if (state === 'open') {
        if (e.key === 'Escape') {
          e.preventDefault();
          setState('closed');
          setFocusedPersona(null);
          setTargetPersona(null);
          setWarningText(null);
          return;
        }

        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          moveFocus(-1);
          return;
        }

        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          moveFocus(1);
          return;
        }

        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const target = focusedPersona ?? activePersona;
          if (target) commitSwitch(target);
          return;
        }

        if (e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          setWarningText('RELEASE SHIFTER FIRST');
          return;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift' && state === 'open') {
        const target = focusedPersona ?? activePersona;
        if (target) {
          commitSwitch(target);
        } else {
          setState('closed');
          setFocusedPersona(null);
          setTargetPersona(null);
          setWarningText(null);
        }
      }
    };

    const handleBlur = () => {
      if (state !== 'closed') {
        setState('closed');
        setFocusedPersona(null);
        setTargetPersona(null);
        setWarningText(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [activePersona, commitSwitch, focusedPersona, moveFocus, state]);

  if (!activePersona) return null;

  const activeConfig = personaData.personas[activePersona],
    displayedPersona = focusedPersona ?? activePersona,
    displayedConfig = personaData.personas[displayedPersona];

  const accentStyle = {
    '--shifter-accent': displayedConfig.accent,
    '--shifter-active-accent': activeConfig.accent,
  } as CSSProperties;

  return (
    <AnimatePresence>
      {state !== 'closed' && (
        <motion.aside
          className={`shifter-hud${state === 'switching' ? ' is-switching' : ''}`}
          style={accentStyle}
          role="dialog"
          aria-label="Persona Shifter"
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{
            duration: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.12,
            ease: 'easeOut',
          }}
        >
          {/* Header Telemetry */}
          <header className="shifter-hud__header">
            <div className="shifter-hud__title">
              <span className="shifter-hud__pulse" />
              <span>ANIMUS // SHIFTER</span>
            </div>
            <span className="shifter-hud__tagline">SUBJECT ARCHETYPE TRANSFER</span>
          </header>

          {/* Radial Nodes Stage */}
          <div className="shifter-hud__radial" aria-live="polite">
            <div className="shifter-hud__orbit" aria-hidden="true" />

            {PERSONAS.map((persona, index) => {
              const config = personaData.personas[persona];
              const isActive = persona === activePersona;
              const isFocused = persona === displayedPersona;
              const isTarget = persona === targetPersona;
              const angle = index * 120 - 90;

              return (
                <button
                  key={persona}
                  type="button"
                  className={`shifter-node${isActive ? ' is-active' : ''}${isFocused ? ' is-focused' : ''}${isTarget ? ' is-target' : ''}`}
                  style={
                    {
                      '--node-accent': config.accent,
                      '--node-angle': `${angle}deg`,
                    } as CSSProperties
                  }
                  aria-label={`${isActive ? 'Active ' : 'Select '}${config.name} persona`}
                  aria-pressed={isActive}
                  disabled={state === 'switching'}
                  onMouseEnter={() => {
                    if (state === 'open') {
                      setFocusedPersona(persona);
                      setWarningText(null);
                    }
                  }}
                  onClick={() => {
                    if (state === 'open') {
                      setFocusedPersona(persona);
                    }
                  }}
                >
                  <span className="shifter-node__portrait">
                    <img src={personaImage(persona)} alt="" />
                  </span>
                  <span className="shifter-node__name">{config.name}</span>
                </button>
              );
            })}

            {/* Central Core */}
            <div className="shifter-core" aria-hidden="true">
              <span className="shifter-core__code">ZETA / 06</span>
              <span className="shifter-core__phase">
                {state === 'switching' ? 'PERSONA SYNCHRONIZATION' : 'SELECT ARCHETYPE'}
              </span>
              <span className="shifter-core__name">{displayedConfig.name.toUpperCase()}</span>
            </div>
          </div>

          {/* Footer Telemetry & Guidance */}
          <footer className="shifter-hud__footer">
            {warningText ? (
              <div className="shifter-hud__warning" role="alert">
                <span className="shifter-hud__warning-icon">!</span>
                <span>{warningText}</span>
              </div>
            ) : (
              <div className="shifter-hud__hint">
                <span>HOLD <kbd>SHIFT</kbd> TO SELECT</span>
                <span className="shifter-hud__hint-sep">//</span>
                <span>RELEASE TO COMMIT</span>
              </div>
            )}
          </footer>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}