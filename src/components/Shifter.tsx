import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePersona } from '../context';
import type { PersonaID } from '../types';
import data from '../data/personas.json';
import icon from '../assets/icons/Shifter.svg';
import './styles/Shifter.css';

type ShifterState = 'closed' | 'open' | 'switching';

const PERSONAS = data.order as readonly PersonaID[], SWITCH_DELAY = 300,
  ASSET_URLS = import.meta.glob<string>('../assets/**/*', { eager: true, import: 'default' });
const personaIMG = (id: PersonaID) => ASSET_URLS[data.personas[id].image] ?? '';

export function Shifter() {
  const { activePersona, selectPersona, setShifterActive } = usePersona(),
    [state, setState] = useState<ShifterState>('closed'),
    [focused, setFocused] = useState<PersonaID | null>(null),
    [warning, setWarning] = useState<string | null>(null),
    timerRef = useRef<number | null>(null);

  const close = useCallback(() => { setState('closed'); setFocused(null); setWarning(null); }, []);
  const commitSwitch = useCallback((persona: PersonaID) => {
    if (state === 'switching') return;
    if (persona === activePersona) return close();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      selectPersona(persona);
      return close();
    }

    setFocused(persona);
    setState('switching');
    timerRef.current = window.setTimeout(() => {
      selectPersona(persona);
      close();
      timerRef.current = null;
    }, SWITCH_DELAY);
  }, [activePersona, close, selectPersona, state]);

  useEffect(() => {
    const open = state !== 'closed';
    setShifterActive(open);
    document.body.style.pointerEvents = open ? 'none' : '';
    return () => {
      setShifterActive(false);
      document.body.style.pointerEvents = '';
    };
  }, [setShifterActive, state]);

  useEffect(() => () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    const isTyping = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return Boolean(el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable || el.closest?.('[contenteditable="true"]')));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      if (e.key === 'Shift' && state === 'closed') {
        setState('open');
        setFocused(activePersona);
        setWarning(null);
      } else if (state === 'open') {
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        else if (['h', 'p'].includes(e.key.toLowerCase())) { e.preventDefault(); setWarning('RELEASE SHIFTER FIRST'); }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift' && state === 'open' && activePersona) commitSwitch(focused ?? activePersona);
    };
    const onClick = (e: MouseEvent) => state === 'open' && !(e.target as Element)?.closest('.shifter-hud') && close();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', close);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', close);
      window.removeEventListener('click', onClick);
    };
  }, [activePersona, close, commitSwitch, focused, state]);

  if (!activePersona) return null;

  const displayed = focused ?? activePersona,
    config = data.personas[displayed],
    style = { '--accent': config.accent } as CSSProperties,
    isOpen = state !== 'closed';
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.aside className={`shifter-hud${state === 'switching' ? ' switching' : ''}`} style={style}
            role="dialog" aria-label="Persona Shifter" transition={{ duration: 0.12, ease: 'easeOut' }}
            initial={{ opacity: 0, scale: 0.94, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }}>
            <div className="title">SHIFTER // SWITCH ARCHETYPE</div>
            <div className="wheel" aria-live="polite">
              {PERSONAS.map((persona) => {
                const item = data.personas[persona];
                return (
                  <button key={persona} type="button" style={{ '--node-accent': item.accent } as CSSProperties}
                    className={`sector ${persona}${persona === displayed ? ' selected' : ''}`}
                    aria-label={`Select ${item.name} persona`} aria-pressed={persona === activePersona}
                    disabled={state === 'switching'} onClick={() => state === 'open' && commitSwitch(persona)}
                    onMouseEnter={() => state === 'open' && (setFocused(persona), setWarning(null))}>
                    <img src={personaIMG(persona)} alt="" draggable={false} />
                  </button>
                );
              })}

              <div className="sector info" aria-hidden="true">
                <span>SELECTED ARCHETYPE</span>
                <strong>{config.name}</strong>
              </div>
              <svg className="dividers" viewBox="0 0 100 100" aria-hidden="true">
                <line x1="0" y1="0" x2="100" y2="100" />
                <line x1="100" y1="0" x2="0" y2="100" />
              </svg>
            </div>

            <footer>
              {warning ? (<div className="warning" role="alert"><span className="badge">!</span><span>{warning}</span></div>) : (
                <div className={`hint${state === 'switching' ? ' active' : ''}`}>
                  {state === 'switching' ? 'SWITCHING ARCHETYPE...' : <><kbd>HOVER</kbd> SELECT <kbd>⇧ SHIFT</kbd> RELEASE TO SWITCH</>}
                </div>
              )}
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>

      <button type="button" className={`toggle${isOpen ? ' active' : ''}`} style={style} aria-expanded={isOpen}
        onClick={() => (isOpen ? close() : (setFocused(activePersona), setState('open')))}>
        <img src={icon} alt="" aria-hidden="true" />
        <kbd>⇧ SHIFT</kbd>
      </button>
    </>
  );
}