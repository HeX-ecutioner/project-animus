import { useCallback, useEffect, useState, type ComponentType, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePersona } from '../context';
import type { MemoryID, PersonaID } from '../types';
import personaData from '../data/personas.json';
import memoriesData from '../data/memories.json';
import icon from '../assets/icons/Helix.svg';

type SequenceModule = { default: ComponentType };

const WIDTH = 380, HEIGHT = 150, CY = 75, RADIUS_Y = 46, LEFT = 32, RIGHT = 348;
const sequenceFiles = import.meta.glob('./sequences/**/*.tsx', { eager: true });
const AVAILABLE = new Set(Object.keys(sequenceFiles));
const getSeqPath = (persona: PersonaID, memoryId: MemoryID) =>
  `./sequences/${persona[0].toUpperCase()}${persona.slice(1)}/Memory${memoryId.slice(4)}.tsx`;

export function MemoryView() {
  const { activePersona, selectedMemoryID } = usePersona();
  if (!activePersona) return null;
  const memory = memoriesData[activePersona].find(({ id }) => id === selectedMemoryID);
  if (!memory) return null;

  const SelectedMemory = (sequenceFiles[getSeqPath(activePersona, selectedMemoryID)] as SequenceModule)?.default;
  return (
    <main className="h-dvh min-h-0 w-full overflow-hidden font-ui-mono text-white" aria-label={`${memory.title} memory`}>
      {SelectedMemory ? <SelectedMemory /> : (
        <section className="mx-auto mt-[12vh] grid max-w-105 gap-3.5 border border-white/12 p-7 text-center uppercase">
          <span className="text-white/50">MEMORY UNAVAILABLE</span>
          <h1 className="text-[1.15rem] tracking-[0.08em]">{memory.title}</h1>
          <p className="text-[0.7rem] tracking-[0.08em] text-white/55">This memory has not been implemented yet.</p>
        </section>
      )}
    </main>
  );
}

export function HelixNav({ onSelectMemory }: { onSelectMemory: (id: MemoryID) => void }) {
  const { activePersona, selectedMemoryID } = usePersona();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let id = 0, last = 0;
    const tick = (now: number) => {
      if (now - last >= 16) {
        last = now;
        setPhase(prev => (prev + 0.03) % (Math.PI * 2));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);

  if (!activePersona) return null;

  const memories = memoriesData[activePersona] as { id: MemoryID; title: string }[];
  const shown = memories.find(m => m.id === (hoveredId ?? selectedMemoryID));
  const shownAvailable = shown ? AVAILABLE.has(getSeqPath(activePersona, shown.id)) : false;
  const span = Math.max(memories.length - 1, 1);

  return (
    <motion.aside className="fixed right-[clamp(12px,3vw,36px)] bottom-[clamp(12px,3vw,30px)] z-50 w-[min(270px,calc(100vw-24px))] border border-[#dce2e6]/25 bg-black/35 p-4 font-ui-mono text-[9px] leading-[1.4] uppercase tracking-[0.14em] text-white backdrop-blur-sm max-sm:right-3 max-sm:bottom-14"
      style={{ '--accent': personaData.personas[activePersona].accent } as CSSProperties}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.2 }}>
      <span className="pointer-events-none absolute top-3.5 left-3.5 h-2.5 w-2.5 border-2 border-(--accent) border-r-0 border-b-0" />
      <span className="pointer-events-none absolute right-3.5 bottom-3.5 h-2.5 w-2.5 border-2 border-(--accent) border-t-0 border-l-0" />

      <div className={`min-h-3.5 text-right text-[10px] ${shownAvailable ? 'text-(--accent)' : 'text-white/55'}`}>HELIX // {shown?.id ?? '--'}</div>
      <div className="relative mt-1 h-25">
        <svg className="h-full w-full overflow-visible" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img">
          {memories.map((memory, i) => {
            const angle = phase - i * 0.75;
            const x = LEFT + (i / span) * (RIGHT - LEFT);
            const z1 = Math.sin(angle), z2 = -z1;
            const y1 = CY - Math.cos(angle) * RADIUS_Y, y2 = CY + Math.cos(angle) * RADIUS_Y;
            const r1 = 6.5 + z1 * 2.5, r2 = 6.5 + z2 * 2.5;
            const op1 = 0.4 + (z1 + 1) * 0.3, op2 = 0.4 + (z2 + 1) * 0.3;

            const isAvail = AVAILABLE.has(getSeqPath(activePersona, memory.id));
            const isSel = memory.id === selectedMemoryID && isAvail;
            const isHigh = isSel || memory.id === hoveredId;

            const glowCls = isHigh
              ? isSel
                ? 'drop-shadow-[0_0_5px_var(--accent)]'
                : isAvail
                  ? 'drop-shadow-[0_0_4px_rgba(255,255,255,0.8)]'
                  : 'drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]'
              : '';
            const lineCls = `[stroke-width:5.5] transition-[stroke] duration-200 ${isSel ? 'stroke-(--accent)' : isAvail ? 'stroke-white' : 'stroke-white/55'
              } ${glowCls}`;
            const circleCls = `stroke-[2] transition-[fill,stroke] duration-200 ${isSel
              ? 'fill-(--accent) stroke-(--accent)'
              : isAvail
                ? 'fill-white stroke-white'
                : 'fill-white stroke-white/55'
              } ${glowCls}`;

            const nodes = z1 < z2
              ? [<circle key="a" className={circleCls} cx={x} cy={y1} r={r1} opacity={op1} />, <circle key="b" className={circleCls} cx={x} cy={y2} r={r2} opacity={op2} />]
              : [<circle key="b" className={circleCls} cx={x} cy={y2} r={r2} opacity={op2} />, <circle key="a" className={circleCls} cx={x} cy={y1} r={r1} opacity={op1} />];

            return (
              <g className={isAvail ? undefined : 'opacity-35'} key={memory.id}>
                <line className={lineCls} x1={x} y1={y1} x2={x} y2={y2} opacity={(op1 + op2) / 2} />
                {nodes}
              </g>
            );
          })}
        </svg>

        <div className="absolute inset-0">
          {memories.map((memory, i) => (
            <button className="absolute top-0 h-full w-9 -translate-x-1/2 cursor-pointer bg-transparent focus-visible:outline-none"
              key={memory.id} type="button" style={{ left: `${((LEFT + (i / span) * (RIGHT - LEFT)) / WIDTH) * 100}%` }}
              aria-pressed={memory.id === selectedMemoryID} onClick={() => onSelectMemory(memory.id)} onFocus={() => setHoveredId(memory.id)}
              onBlur={() => setHoveredId(null)} onMouseEnter={() => setHoveredId(memory.id)} onMouseLeave={() => setHoveredId(null)}
            />
          ))}
        </div>
      </div>

      <div className={`min-h-3.5 truncate border-t border-white/35 pt-2 ${shownAvailable ? 'text-(--accent)' : 'text-white/55'}`}
        aria-live="polite">{shown ? shown.title : 'Select a memory'}</div>
    </motion.aside>
  );
}

export function Helix() {
  const { activePersona, setSelectedMemoryID, isShifterActive } = usePersona();
  const [open, setOpen] = useState(true);
  const toggle = useCallback(() => setOpen(prev => !prev), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || isShifterActive) return;
      const el = e.target as HTMLElement | null;
      if (el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable || el.closest?.('[contenteditable="true"]'))) return;
      if (e.key.toLowerCase() === 'h') { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isShifterActive, toggle]);

  const accent = activePersona ? personaData.personas[activePersona].accent : '#fff';

  return (
    <>
      <MemoryView />
      <AnimatePresence>{open && !isShifterActive && <HelixNav onSelectMemory={setSelectedMemoryID} />}</AnimatePresence>
      <button className="group fixed bottom-[clamp(12px,3vw,30px)] left-[clamp(12px,3vw,36px)] z-20 inline-flex cursor-pointer items-center gap-2 border border-[#dce2e6]/25 bg-black/36 px-2 py-1.5 font-ui-mono text-[9px] leading-[1.4] text-white/80 backdrop-blur-sm transition-[border-color,color,background-color] duration-200 select-none hover:border-(--accent) hover:bg-black/55 hover:text-white focus-visible:outline-none data-[active=true]:border-(--accent) data-[active=true]:text-white max-sm:bottom-3 max-sm:left-3 max-sm:gap-1.5 motion-reduce:transition-none"
        style={{ '--accent': accent } as CSSProperties} type="button" data-active={open} aria-expanded={open} onClick={toggle}>
        <img src={icon} aria-hidden="true" className="h-5 w-5 invert"/>
        <kbd className="inline-grid h-4 min-w-4.25 place-items-center rounded-xs border border-white/25 bg-white/8 px-1 font-inherit text-[8px] leading-none text-white/85 transition-[border-color,color] duration-200 group-hover:border-(--accent) group-hover:text-white group-data-[active=true]:border-(--accent) group-data-[active=true]:text-white motion-reduce:transition-none">H</kbd>
      </button>
    </>
  );
}