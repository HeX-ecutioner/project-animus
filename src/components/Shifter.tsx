import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePersona } from '../context';
import type { PersonaID } from '../types';
import personaData from '../data/personas.json';
import icon from '../assets/icons/Shifter.svg';
import './styles/Shifter.css';

const PERSONAS = personaData.order as readonly PersonaID[], SWITCH_DELAY = 300;
const personaImage = (id: PersonaID) => new URL(personaData.personas[id].image, import.meta.url).href;

type ShifterState = 'closed' | 'open' | 'switching';

function ShifterToggle({ active, accent, }: { active: boolean; accent: string; onToggle: () => void }) {
  return (
    <button type="button" className={`shifter-toggle${active ? ' is-active' : ''}`}
      style={{ '--shifter-accent': accent } as CSSProperties} aria-label="Hold SHIFT key to shift persona"
    >
      <img src={icon} alt="" aria-hidden="true" />
      <kbd>⇧ SHIFT</kbd>
    </button>
  );
}

export function Shifter() {
  const { activePersona, selectPersona, setShifterActive } = usePersona(),
    [state, setState] = useState<ShifterState>('closed'),
    [focusedPersona, setFocusedPersona] = useState<PersonaID | null>(null),
    [warningText, setWarningText] = useState<string | null>(null),
    switchTimer = useRef<number | null>(null);

  const close = useCallback(() => {
    setState('closed'); setFocusedPersona(null); setWarningText(null);
  }, []);

  const commitSwitch = useCallback(
    (persona: PersonaID) => {
      if (state === 'switching') return;
      if (persona === activePersona) return close();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        selectPersona(persona); return close();
      }

      setFocusedPersona(persona);
      setState('switching');
      switchTimer.current = window.setTimeout(() => {
        selectPersona(persona); close(); switchTimer.current = null;
      }, SWITCH_DELAY);
    },
    [activePersona, close, selectPersona, state]
  );

  useEffect(() => {
    setShifterActive(state !== 'closed');
    return () => setShifterActive(false);
  }, [setShifterActive, state]);

  useEffect(() => {
    document.body.style.pointerEvents = (state !== 'closed') ? 'none' : '';
    return () => { document.body.style.pointerEvents = '' };
  }, [state]);

  useEffect(() => () => {
    if (switchTimer.current !== null) clearTimeout(switchTimer.current);
  }, []);

  useEffect(() => {
    const isTyping = (target: EventTarget | null) => {
      const e = target as HTMLElement | null;
      return Boolean(e && (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.tagName) || e.isContentEditable || e.closest?.('[contenteditable="true"]')));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;

      if (e.key === 'Shift') {
        if (state === 'closed') {
          setState('open');
          setFocusedPersona(activePersona);
          setWarningText(null);
        }
      } else if (state === 'open') {
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        } else if (e.key.toLowerCase() === 'h' || e.key.toLowerCase() === 'p') {
          e.preventDefault();
          setWarningText('RELEASE SHIFTER FIRST');
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => { if (e.key === 'Shift' && state === 'open') commitSwitch(focusedPersona ?? activePersona!) };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', close);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', close);
    };
  }, [activePersona, close, commitSwitch, focusedPersona, state]);

  if (!activePersona) return null;

  const displayedPersona = focusedPersona ?? activePersona;
  const displayedConfig = personaData.personas[displayedPersona];
  const accent = displayedConfig.accent;
  const toggle = () => (state === 'closed' ? (setFocusedPersona(activePersona), setState('open')) : close());
  return (
    <>
      <AnimatePresence>
        {state !== 'closed' && (
          <motion.aside className={`shifter-hud${state === 'switching' ? ' is-switching' : ''}`}
            style={{ '--shifter-accent': accent } as CSSProperties}
            role="dialog" aria-label="Persona Shifter"
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.12, ease: 'easeOut' }}
          >
            <div className="shifter-hud__title">SHIFTER // SWITCH ARCHETYPE</div>
            <div className="shifter-wheel" aria-live="polite">
              {PERSONAS.map((persona) => {
                const config = personaData.personas[persona];
                return (
                  <button key={persona} type="button" style={{ '--node-accent': config.accent } as CSSProperties}
                    className={`shifter-sector shifter-sector--${persona}${persona === displayedPersona ? ' is-selected' : ''}`}
                    aria-label={`Select ${config.name} persona`} aria-pressed={persona === activePersona}
                    disabled={state === 'switching'} onClick={() => state === 'open' && commitSwitch(persona)}
                    onMouseEnter={() => state === 'open' && (setFocusedPersona(persona), setWarningText(null))}
                  >
                    <img src={personaImage(persona)} alt="" draggable={false} />
                  </button>
                );
              })}
              <div className="shifter-sector shifter-sector--info" aria-hidden="true">
                <span>SELECTED ARCHETYPE</span>
                <strong>{displayedConfig.name}</strong>
              </div>
              <svg className="shifter-wheel__dividers" viewBox="0 0 100 100" aria-hidden="true">
                <line x1="0" y1="0" x2="100" y2="100" />
                <line x1="100" y1="0" x2="0" y2="100" />
              </svg>
            </div>
            <footer className="shifter-hud__footer">
              {warningText ? (
                <div className="shifter-hud__warning" role="alert">
                  <span className="shifter-hud__warning-icon">!</span>
                  <span>{warningText}</span>
                </div>
              ) : (
                <div className="shifter-hud__hint">
                  {state === 'switching' ? <span className="text-[11px]">SWITCHING ARCHETYPE...</span>
                    : <span className="text-[8.5px]"><kbd>HOVER</kbd> SELECT <kbd>⇧ SHIFT</kbd> RELEASE TO SWITCH</span>
                  }
                </div>
              )}
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>
      <ShifterToggle active={state !== 'closed'} accent={accent} onToggle={toggle} />
    </>
  );
}