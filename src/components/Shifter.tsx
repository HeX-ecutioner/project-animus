import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePersona } from '../context';
import type { PersonaID } from '../types';
import data from '../data/personas.json';
import icon from '../assets/icons/Shifter.svg';

type ShifterState = 'closed' | 'open' | 'switching';

const PERSONAS = data.order as readonly PersonaID[], SWITCH_DELAY = 300,
  ASSET_URLS = import.meta.glob<string>('../assets/archetypes/*', { eager: true, import: 'default' }),
  personaIMG = (id: PersonaID) => ASSET_URLS[data.personas[id].image] ?? '';

const SECTOR_STYLES: Record<PersonaID, { clip: string; vars: CSSProperties }> = {
  casual: {
    clip: '[clip-path:polygon(50%_50%,0_0,0_100%)]',
    vars: { '--tx': '-28%', '--ty': '16%', '--s': '0.88', '--s-hover': '0.95' } as CSSProperties,
  },
  professional: {
    clip: '[clip-path:polygon(50%_50%,0_0,100%_0)]',
    vars: { '--ty': '-14%', '--s': '0.85', '--s-hover': '0.92' } as CSSProperties,
  },
  gamer: {
    clip: '[clip-path:polygon(50%_50%,100%_0,100%_100%)]',
    vars: { '--tx': '26%', '--ty': '12%', '--s': '0.86', '--s-hover': '0.93' } as CSSProperties,
  },
};

const KBD_CLS = 'inline-grid h-4 min-w-5.5 place-items-center rounded-xs border border-white/25 bg-white/8 px-1.25 font-inherit leading-none text-white/90';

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
          <motion.aside className="shifter-hud pointer-events-auto fixed right-[clamp(12px,3vw,36px)] bottom-[clamp(12px,3vw,30px)] z-30 w-[min(280px,calc(100vw-24px))] border border-[#dce2e6]/25 bg-[#05070a]/94 px-3.5 pt-4 pb-3.5 font-ui-mono text-[9px] leading-[1.4] uppercase tracking-[0.14em] text-white shadow-[0_18px_50px_rgba(0,0,0,0.6)] transition-[border-color,box-shadow] duration-200 select-none data-[switching=true]:border-(--accent) data-[switching=true]:shadow-[0_0_28px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
            style={style} data-switching={state === 'switching'} role="dialog" transition={{ duration: 0.12, ease: 'easeOut' }}
            initial={{ opacity: 0, scale: 0.94, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }}>
            <span className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-2 border-(--accent) border-b-0 border-l-0" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-2 border-(--accent) border-t-0 border-r-0" />

            <div className="text-[11px] text-(--accent)">SHIFTER // SWITCH ARCHETYPE</div>
            <div className="relative mx-auto my-3 h-55 w-55 overflow-hidden rounded-full border border-white/15 bg-[#0f1419]/60" aria-live="polite">
              {PERSONAS.map((persona) => {
                const item = data.personas[persona], sector = SECTOR_STYLES[persona];
                return (
                  <button className={`group absolute inset-0 flex cursor-pointer items-center justify-center overflow-hidden bg-[#0c1016]/82 text-white/65 transition-[color,background-color] duration-200 hover:bg-[color-mix(in_srgb,var(--node-accent)_18%,transparent)] hover:text-white data-[selected=true]:bg-[color-mix(in_srgb,var(--node-accent)_18%,transparent)] data-[selected=true]:text-white ${sector.clip}`}
                    key={persona} type="button" data-selected={persona === displayed} style={{ '--node-accent': item.accent, ...sector.vars } as CSSProperties}
                    aria-pressed={persona === activePersona} disabled={state === 'switching'} onClick={() => state === 'open' && commitSwitch(persona)}
                    onMouseEnter={() => state === 'open' && (setFocused(persona), setWarning(null))}>
                    <img className="absolute inset-0 h-full w-full object-cover opacity-50 grayscale brightness-[0.38] contrast-90 transform-[translate(var(--tx,0%),var(--ty,0%))_scale(var(--s,1))] transition-[filter,opacity,transform] duration-250 group-hover:opacity-100 group-hover:grayscale-0 group-hover:brightness-105 group-hover:contrast-105 group-hover:[--s:var(--s-hover)] group-data-[selected=true]:opacity-100 group-data-[selected=true]:grayscale-0 group-data-[selected=true]:brightness-105 group-data-[selected=true]:contrast-105 group-data-[selected=true]:[--s:var(--s-hover)]"
                      src={personaIMG(persona)} draggable={false}/>
                  </button>
                );
              })}

              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-2 flex flex-col items-center justify-end overflow-hidden bg-[#070a0f]/94 px-3 pb-5 text-center [clip-path:polygon(50%_50%,100%_100%,0_100%)]">
                <span className="text-[7px] font-medium tracking-[0.16em] text-white/50">SELECTED ARCHETYPE</span>
                <strong className="mt-1 text-[13px] font-extrabold tracking-[0.14em] text-(--accent) [text-shadow:0_0_12px_color-mix(in_srgb,var(--accent)_60%,transparent)]">
                  {config.name}
                </strong>
              </div>
              <svg className="pointer-events-none absolute inset-0 z-4 h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
                <line className="stroke-white/20 stroke-0.7" x1="0" y1="0" x2="100" y2="100" />
                <line className="stroke-white/20 stroke-0.7" x1="100" y1="0" x2="0" y2="100" />
              </svg>
            </div>

            <footer className="mt-1 flex min-h-5.5 items-center justify-center border-t border-white/10 pt-2 text-center">
              {warning ? (
                <div className="flex items-center justify-center gap-1.75 text-[8px] font-semibold tracking-[0.08em] text-[#facc15]" role="alert">
                  <span className="inline-flex h-3.25 w-3.5 items-center justify-center rounded-full border border-current text-[7px]">!</span>
                  <span>{warning}</span>
                </div>
              ) : (
                <div className={`flex items-center justify-center gap-1.75 tracking-[0.08em] ${state === 'switching' ? 'text-[11px] text-white' : 'text-[8.5px] text-white/55'}`}>
                  {state === 'switching' ? 'SWITCHING ARCHETYPE...' : <><kbd className={KBD_CLS}>HOVER</kbd> SELECT <kbd className={KBD_CLS}>⇧ SHIFT</kbd> RELEASE TO SWITCH</>}
                </div>
              )}
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>

      <button className="group pointer-events-auto fixed bottom-[clamp(12px,3vw,30px)] left-[clamp(82px,9vw,110px)] z-20 inline-flex cursor-pointer items-center gap-2 border border-[#dce2e6]/25 bg-black/36 p-1.5 font-ui-mono text-[9px] leading-[1.4] text-white/80 transition-[border-color,color] duration-200 select-none hover:border-(--accent) hover:text-white focus-visible:outline-none data-[active=true]:border-(--accent) data-[active=true]:text-white max-sm:bottom-3 max-sm:left-20.5"
        type="button" data-active={isOpen} style={style} aria-expanded={isOpen} onClick={() => (isOpen ? close() : (setFocused(activePersona), setState('open')))}>
        <img className="h-5 w-5 invert" src={icon} alt="" aria-hidden="true" />
        <kbd className={`${KBD_CLS} px-1 text-[8px] group-hover:border-(--accent) group-hover:text-white group-data-[active=true]:border-(--accent) group-data-[active=true]:text-white`}>
          ⇧ SHIFT
        </kbd>
      </button>
    </>
  );
}