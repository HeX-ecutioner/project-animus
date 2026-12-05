import { useCallback, useEffect, useState, type ComponentType, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePersona } from '../context';
import type { MemoryID, PersonaID } from '../types';
import personaData from '../data/personas.json';
import memoriesData from '../data/memories.json';
import icon from '../assets/icons/Helix.svg';
import './styles/Helix.css';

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
    <main className="memory-view" aria-label={`${memory.title} memory`}>
      {SelectedMemory ? <SelectedMemory /> : (
        <section className="placeholder">
          <span>MEMORY UNAVAILABLE</span> <h1>{memory.title}</h1> <p>This memory has not been implemented yet.</p>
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
      if (now - last >= 16) { // 60 FPS (1000/60 = 16.67ms)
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
    <motion.aside className="helix-hud" aria-label="Genetic memory navigation"
      style={{ '--accent': personaData.personas[activePersona].accent } as CSSProperties}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.2 }}
    >
      <div className={`title${shownAvailable ? '' : ' unavailable'}`}>HELIX // {shown?.id ?? '--'}</div>

      <div className="visual">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img">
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

            const cls = ['strand', !isAvail && 'unavailable', isSel && 'selected', isHigh && 'highlighted'].filter(Boolean).join(' ');
            const nodes = z1 < z2
              ? [<circle key="a" cx={x} cy={y1} r={r1} opacity={op1} />, <circle key="b" cx={x} cy={y2} r={r2} opacity={op2} />]
              : [<circle key="b" cx={x} cy={y2} r={r2} opacity={op2} />, <circle key="a" cx={x} cy={y1} r={r1} opacity={op1} />];

            return (
              <g className={cls} key={memory.id}>
                <line x1={x} y1={y1} x2={x} y2={y2} opacity={(op1 + op2) / 2} />
                {nodes}
              </g>
            );
          })}
        </svg>

        <div className="nodes">
          {memories.map((memory, i) => (
            <button key={memory.id} type="button" style={{ left: `${((LEFT + (i / span) * (RIGHT - LEFT)) / WIDTH) * 100}%` }}
              aria-pressed={memory.id === selectedMemoryID} onClick={() => onSelectMemory(memory.id)}
              onFocus={() => setHoveredId(memory.id)} onBlur={() => setHoveredId(null)}
              onMouseEnter={() => setHoveredId(memory.id)} onMouseLeave={() => setHoveredId(null)} />
          ))}
        </div>
      </div>

      <div className={`label${shownAvailable ? '' : ' unavailable'}`} aria-live="polite">
        {shown ? shown.title : 'Select a memory'}
      </div>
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
      <button type="button" className={`helix-toggle${open ? ' active' : ''}`}
        style={{ '--accent': accent } as CSSProperties} aria-label="Toggle Helix" aria-expanded={open} onClick={toggle}>
        <img src={icon} alt="" aria-hidden="true" />
        <kbd>H</kbd>
      </button>
    </>
  );
}