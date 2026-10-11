import { useState, useEffect, useCallback, type ComponentType, type CSSProperties } from 'react';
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
      {SelectedMemory ? (
        <SelectedMemory />
      ) : (
        <section className="memory-view__placeholder">
          <span>MEMORY UNAVAILABLE</span>
          <h1>{memory.title}</h1>
          <p>This memory has not been implemented yet.</p>
        </section>
      )}
    </main>
  );
}

export function HelixNav({ onSelectMemory }: { onSelectMemory: (id: MemoryID) => void }) {
  const { activePersona, selectedMemoryID } = usePersona(),
    [hoveredId, setHoveredId] = useState<string | null>(null),
    [phase, setPhase] = useState(0);

  useEffect(() => {
    let id: number;
    const animate = () => {
      setPhase((prev) => (prev + 0.01) % (Math.PI * 2));
      id = requestAnimationFrame(animate);
    };
    id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, []);

  if (!activePersona) return null;

  const memories = memoriesData[activePersona] as { id: MemoryID; title: string }[];
  const available = new Set(Object.keys(sequenceFiles));
  const shown = memories.find((m) => m.id === (hoveredId ?? selectedMemoryID)),
    shownAvailable = shown ? available.has(getSeqPath(activePersona, shown.id)) : false;

  return (
    <motion.aside
      className="memory-helix"
      style={{ '--helix-accent': personaData.personas[activePersona].accent } as CSSProperties}
      aria-label="Genetic memory navigation"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.2 }}
    >
      <div className={`memory-helix__title${shownAvailable ? '' : ' is-unavailable'}`}>
        HELIX // {shown?.id ?? '--'}
      </div>

      <div className="memory-helix__visual">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img">
          {memories.map((memory, i) => {
            const angle = phase - i * 0.75;
            const x = LEFT + (i / Math.max(memories.length - 1, 1)) * (RIGHT - LEFT);
            const z1 = Math.sin(angle), z2 = -z1;
            const y1 = CY - Math.cos(angle) * RADIUS_Y, y2 = CY + Math.cos(angle) * RADIUS_Y;
            const r1 = 6.5 + z1 * 2.5, r2 = 6.5 + z2 * 2.5;
            const op1 = 0.4 + (z1 + 1) * 0.3, op2 = 0.4 + (z2 + 1) * 0.3;

            const isAvail = available.has(getSeqPath(activePersona, memory.id)),
              isSel = memory.id === selectedMemoryID && isAvail,
              isHigh = isSel || memory.id === hoveredId;

            const cls = [
              'memory-helix__strand',
              !isAvail && 'memory-helix__strand--unavailable',
              isSel && 'memory-helix__strand--selected',
              isHigh && 'memory-helix__strand--highlighted',
            ].filter(Boolean).join(' ');

            return (
              <g className={cls} key={memory.id}>
                <line x1={x} y1={y1} x2={x} y2={y2} opacity={(op1 + op2) / 2} />
                {z1 < z2 ? (
                  <>
                    <circle cx={x} cy={y1} r={r1} opacity={op1} />
                    <circle cx={x} cy={y2} r={r2} opacity={op2} />
                  </>
                ) : (
                  <>
                    <circle cx={x} cy={y2} r={r2} opacity={op2} />
                    <circle cx={x} cy={y1} r={r1} opacity={op1} />
                  </>
                )}
              </g>
            );
          })}
        </svg>

        <div className="memory-helix__buttons">
          {memories.map((memory, i) => (
            <button
              key={memory.id}
              type="button"
              className={memory.id === selectedMemoryID && available.has(getSeqPath(activePersona, memory.id)) ? 'is-selected' : ''}
              style={{ left: `${((LEFT + (i / Math.max(memories.length - 1, 1)) * (RIGHT - LEFT)) / WIDTH) * 100}%` }}
              aria-label={`Select memory: ${memory.title}`}
              aria-pressed={memory.id === selectedMemoryID}
              onClick={() => onSelectMemory(memory.id)}
              onFocus={() => setHoveredId(memory.id)}
              onBlur={() => setHoveredId(null)}
              onMouseEnter={() => setHoveredId(memory.id)}
              onMouseLeave={() => setHoveredId(null)}
            />
          ))}
        </div>
      </div>

      <div className={`memory-helix__label${shownAvailable ? '' : ' is-unavailable'}`} aria-live="polite">
        {shown ? shown.title : 'Select a memory'}
      </div>
    </motion.aside>
  );
}

export function HelixToggle({ isVisible, onToggle, style }: { isVisible: boolean; onToggle: () => void; style?: CSSProperties }) {
  return (
    <button
      type="button"
      className={`helix-toggle${isVisible ? ' is-active' : ''}`}
      style={style}
      onClick={onToggle}
      aria-label="Toggle Helix"
    >
      <img className="h-4 w-4 invert" src={icon} alt="" aria-hidden="true" />
      <kbd className="helix-toggle__kbd">H</kbd>
    </button>
  );
}

export function Helix() {
  const { activePersona, setSelectedMemoryID, isShifterActive } = usePersona(),
    [isNavVisible, setIsNavVisible] = useState(true),
    toggleNav = useCallback(() => setIsNavVisible((prev) => !prev), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable || t.closest?.('[contenteditable="true"]'))) return;

      if (e.key === 'h' || e.key === 'H') {
        if (isShifterActive) return;
        e.preventDefault();
        toggleNav();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleNav, isShifterActive]);

  const accent = activePersona ? personaData.personas[activePersona].accent : '#fff',
    shouldShowNav = isNavVisible && !isShifterActive;

  return (
    <>
      <MemoryView />
      <AnimatePresence>
        {shouldShowNav && <HelixNav onSelectMemory={setSelectedMemoryID} />}
      </AnimatePresence>
      <HelixToggle isVisible={isNavVisible} onToggle={toggleNav} style={{ '--helix-accent': accent } as CSSProperties} />
    </>
  );
}