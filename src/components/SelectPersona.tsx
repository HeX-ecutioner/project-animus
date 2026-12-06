import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { PersonaID } from '../types';
import personaData from '../data/personas.json';
import memoriesData from '../data/memories.json';

type PersonaProps = { onSelect: (persona: PersonaID) => void };

const ORDER = personaData.order as readonly PersonaID[],
  CONFIGS = personaData.personas,
  ASSET_URLS = import.meta.glob<string>('../assets/archetypes/*', { eager: true, import: 'default' }),
  personaIMG = (id: PersonaID) => ASSET_URLS[CONFIGS[id].image] ?? '';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1],
  EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1],
  KBD_CLS = 'inline-grid h-5 min-w-5.5 place-items-center rounded-xs border border-white/25 bg-white/[0.06] px-1.25 font-ui-mono text-[8px] text-white/85',
  BRACKET_BASE = 'pointer-events-none absolute z-5 h-2.5 w-2.5 border-2 border-(--accent)',
  PULSE_DOT = 'h-1.75 w-1.75 flex-[0_0_7px] rounded-full bg-(--accent) shadow-[0_0_8px_var(--accent)] animate-pulse-dot motion-reduce:animate-none',
  NAV_BTN = 'absolute top-1/2 z-10 grid h-13 w-13 -translate-y-1/2 cursor-pointer place-items-center rounded border border-white/18 bg-[#0c1016]/65 text-[32px] leading-none text-white backdrop-blur-[10px] transition-all duration-200 hover:enabled:-translate-y-1/2 hover:enabled:scale-[1.08] hover:enabled:border-(--accent) hover:enabled:bg-[#141a24]/90 hover:enabled:text-(--accent) focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-30',
  BRACKETS = [
    'top-1.5 left-1.5 border-r-0 border-b-0',
    'top-1.5 right-1.5 border-b-0 border-l-0',
    'bottom-1.5 left-1.5 border-t-0 border-r-0',
    'right-1.5 bottom-1.5 border-t-0 border-l-0',
  ],
  HINTS = [['←', '→', 'NAVIGATE'], ['HOVER', 'PREVIEW'], ['CLICK', 'SELECT'], ['ENTER', 'SYNCHRONIZE']] as const;

export function SelectPersona({ onSelect }: PersonaProps) {
  const [selected, setSelected] = useState<PersonaID>('professional'),
    [hovered, setHovered] = useState<PersonaID | null>(null),
    [confirming, setConfirming] = useState(false),
    timerRef = useRef<number | null>(null);

  const current = CONFIGS[selected], active = hovered ? CONFIGS[hovered] : null;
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

  useEffect(() => () => window.clearTimeout(timerRef.current ?? undefined), []);

  useEffect(() => {
    if (confirming) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const dir = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : 0;
      if (dir) { e.preventDefault(); navigate(dir); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); confirm(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirm, confirming, navigate]);

  return (
    <motion.main className="fixed inset-0 z-90 overflow-hidden bg-[#06070a] font-ui-sans text-white select-none"
      style={{ '--accent': current.accent, '--soft': current.accentSoft, '--glow': current.glow } as CSSProperties}
      initial={{ opacity: 0, scale: 0.94, filter: 'blur(12px)', clipPath: 'inset(7% 5% 7% 5%)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }} transition={{ duration: 0.9, delay: 0.08, ease: EASE_OUT }}>
      <header className="absolute top-[clamp(20px,4vh,48px)] right-[clamp(24px,5vw,64px)] left-[clamp(24px,5vw,64px)] z-10 flex items-start justify-between">
        <div className="flex flex-col">
          <div className="flex w-fit items-center gap-1.75 rounded-xs border border-white/12 bg-white/5 px-2.5 py-1 font-ui-mono text-[10px] tracking-[0.22em] text-white/75">
            <span className={PULSE_DOT} />
            <span>ANIMUS // ONLINE</span>
          </div>
          <p className="mt-1.25 font-ui-mono text-[11px] uppercase tracking-[0.16em] text-white/45">
            Synchronize subject archetype profile
          </p>
        </div>
        <div className="flex flex-col items-end gap-0.75 font-ui-mono max-sm:hidden">
          <span className="text-[10px] tracking-[0.2em] text-white/35">ACTIVE SELECTION</span>
          <span className="text-[13px] font-bold tracking-[0.12em] transition-colors duration-300" style={{ color: current.accent }}>
            {current.name.toUpperCase()}
          </span>
        </div>
      </header>

      <section className="absolute inset-0 z-5" aria-live="polite">
        <button type="button" className={`${NAV_BTN} left-[clamp(24px,5vw,64px)]`} aria-label="Previous persona" onClick={() => navigate(-1)} disabled={confirming}>
          <span className="-translate-y-1">‹</span>
        </button>

        <div className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden bg-[#050608]" aria-hidden="true">
          {ORDER.map(id => (
            <motion.img className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-0 will-change-[opacity,transform]"
              key={id} src={personaIMG(id)} transition={{ duration: 0.8, ease: EASE }} animate={{
                opacity: id === selected ? 1 : 0,
                scale: id === selected ? 1 : 1.02,
                filter: id === selected ? 'blur(0px) saturate(1)' : 'blur(2px) saturate(0.75)',
              }}
            />
          ))}
        </div>

        <button type="button" className={`${NAV_BTN} right-[clamp(24px,5vw,64px)]`} aria-label="Next persona" onClick={() => navigate(1)} disabled={confirming}>
          <span className="-translate-y-1">›</span>
        </button>
      </section>

      <AnimatePresence mode="wait">
        {hovered && active && !confirming && (
          <motion.aside className="absolute right-[clamp(24px,5vw,64px)] bottom-[clamp(18px,3vh,32px)] z-15 w-[min(320px,32vw)] rounded-[3px] border border-white/10 border-l-[3px] border-l-(--accent) bg-[#080b10]/82 px-5 py-4.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-md transition-[border-color] duration-400 max-lg:w-[min(360px,calc(100vw-48px))]"
            key={hovered} style={{ '--accent': active.accent, '--glow': active.glow } as CSSProperties}
            onMouseEnter={() => setHovered(hovered)} onMouseLeave={() => setHovered(null)}
            initial={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)' }}
            transition={{ duration: 0.35, ease: EASE }}>
            <div className="mb-3.5 border-b border-white/8 pb-2.5">
              <div className="flex items-center justify-between font-ui-mono text-[9px] tracking-[0.22em] text-white/40">
                <span>SEQUENCE</span>
                <strong style={{ color: active.accent }}>[PREVIEW]</strong>
              </div>
              <h2 className="mt-1.5 .5 text-[22px] font-extrabold italic uppercase tracking-[-0.02em]">{active.name}</h2>
            </div>

            <div className="mb-4 flex flex-col gap-2">
              {memoriesData[hovered].map((memory, idx) => (
                <motion.div className="flex flex-col gap-0.75"
                  key={memory.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.06, ease: EASE }}>
                  <div className="flex items-center justify-between font-ui-mono">
                    <span className="text-[8px] tracking-[0.15em] text-white/30">0{idx + 1}</span>
                    <span className="text-[9px] font-semibold uppercase tracking-widest text-white/90">{memory.title}</span>
                  </div>
                  <div className="h-0.5 w-full overflow-hidden rounded-[1px] bg-white/10" aria-hidden="true">
                    <div className="h-full w-full rounded-[1px]" style={{ backgroundColor: active.accent, boxShadow: `0 0 10px ${active.accent}` }} />
                  </div>
                </motion.div>
              ))}
            </div>

            <button className="group relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-xs border border-(--accent) bg-white/6 px-3.5 py-2.5 font-ui-mono text-white"
              type="button" style={{ borderColor: active.accent }} onClick={() => confirm(hovered)}>
              <span className="absolute inset-0 opacity-15 transition-opacity duration-200 group-hover:opacity-[0.28]" style={{ backgroundColor: active.accent }} />
              <span className="relative z-2 text-[10px] font-bold tracking-[0.18em]">CONFIRM SELECTION</span>
              <span className="z-2 rounded-xs border border-white/20 bg-black/40 px-1.5 py-0.5 text-[9.5px] text-white/80">CLICK</span>
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="absolute bottom-[clamp(68px,10vh,92px)] left-1/2 z-12 flex -translate-x-1/2 gap-1.5 rounded-[30px] border border-white/12 bg-[#0a0e14]/75 px-1.5 py-1 backdrop-blur-md max-sm:bottom-14.5"
        onMouseLeave={() => setHovered(null)}>
        {ORDER.map(id => (
          <button className="group flex cursor-pointer items-center gap-2 rounded-[20px] border border-transparent bg-transparent px-3.5 py-1.5 font-ui-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white/55 transition-all duration-200 data-[active=false]:hover:bg-white/4 data-[active=false]:hover:text-white/85 data-[active=true]:border-(--tab-accent) data-[active=true]:bg-white/8 data-[active=true]:text-white"
            key={id} type="button" data-active={id === selected} style={{ '--tab-accent': CONFIGS[id].accent } as CSSProperties}
            onMouseEnter={() => !confirming && setHovered(id)} onClick={() => !confirming && (setSelected(id), setHovered(null))}>
            <span className="h-2 w-2 rounded-full bg-white/25 transition-all duration-200 group-data-[active=true]:bg-(--tab-accent) group-data-[active=true]:shadow-[0_0_8px_var(--tab-accent)]" />
            <span>{CONFIGS[id].name}</span>
          </button>
        ))}
      </div>

      <footer className="absolute right-[clamp(24px,5vw,64px)] bottom-[clamp(18px,3vh,32px)] left-[clamp(24px,5vw,64px)] z-10 flex items-center justify-between font-ui-mono text-[10px] tracking-[0.18em] text-white/45">
        <div className="flex items-center gap-5.5 max-sm:gap-2.5 max-sm:text-[8px]">
          {HINTS.map(hint => (
            <span key={hint.at(-1)} className="flex items-center gap-1.5">
              {hint.slice(0, -1).map(k => <kbd key={k} className={KBD_CLS}>{k}</kbd>)} {hint.at(-1)}
            </span>
          ))}
        </div>
      </footer>

      <AnimatePresence>
        {confirming && (
          <motion.div className="fixed inset-0 z-100 grid place-items-center bg-[#030407]/88 backdrop-blur-md"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="pointer-events-none absolute inset-0 animate-confirm-flash" style={{ backgroundColor: current.accent }} />
            <motion.div className="relative z-2 w-[min(520px,calc(100vw-40px))] overflow-hidden rounded border border-white/14 bg-[#080c12]/94 px-8 py-7 shadow-[0_30px_80px_rgba(0,0,0,0.9),0_0_35px_var(--soft)]"
              style={{ '--accent': current.accent } as CSSProperties} initial={{ scale: 0.92, opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ scale: 1, opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ scale: 0.95, opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}>
              {BRACKETS.map(c => <span key={c} className={`${BRACKET_BASE} ${c}`} />)}
              <div className="pointer-events-none absolute inset-0" />
              <div className="pointer-events-none absolute -inset-1/2 opacity-35"
                style={{ background: `radial-gradient(circle at 50% 50%, ${current.glow} 0%, transparent 70%)` }} />

              <div className="relative z-2 flex items-center gap-2 border-b border-white/8 pb-3 font-ui-mono text-[10px] tracking-[0.2em] text-white/85">
                <span className={PULSE_DOT} />
                <span>ANIMUS // MEMORY SYNCHRONIZATION</span>
              </div>
              <div className="relative z-2 py-6 pb-5 text-center">
                <span className="mb-1.5 block font-ui-mono text-[9px] tracking-[0.24em] text-white/40">CONSTRUCTING ARCHETYPE</span>
                <h2 className=" text-[clamp(34px,5vw,48px)] leading-[0.95] font-black italic uppercase tracking-[-0.03em] [text-shadow:0_0_22px_var(--accent)]"
                  style={{ color: current.accent }}>{current.name.toUpperCase()}</h2>
              </div>
              <div className="relative z-2 mt-2.5">
                <div className="mb-1.5 flex items-center justify-between font-ui-mono text-[9px] tracking-[0.18em] text-white/50">
                  <span>DNA INTEGRITY SYNC</span>
                  <strong style={{ color: current.accent }}>SYNCHRONIZING...</strong>
                </div>
                <div className="relative h-1.5 w-full overflow-hidden rounded-xs border border-white/14 bg-white/8">
                  <div className="pointer-events-none absolute inset-0 z-3 bg-[repeating-linear-gradient(90deg,transparent_0_11px,rgba(0,0,0,0.7)_11px_12px)]" />
                  <motion.div className="relative z-2 h-full w-full origin-left rounded-[1px]"
                    style={{ backgroundColor: current.accent, boxShadow: `0 0 16px ${current.accent}` }}
                    initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.05, ease: EASE }}/>
                </div>
              </div>
              <div className="relative z-2 mt-3.5 flex items-center justify-between border-t border-white/6 pt-2.5 font-ui-mono text-[9px] tracking-[0.18em] text-white/35">
                <span>MEMORIES: 06 / 06</span><span>BUFFER: STABLE</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}