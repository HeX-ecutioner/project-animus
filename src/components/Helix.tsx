import { useState, useEffect, type ComponentType, type CSSProperties } from 'react';
import { usePersona } from '../context';
import type { MemoryID, PersonaID } from '../types';
import personaData from '../data/personas.json';
import memoriesData from '../data/memories.json';
import './styles/Helix.css';

const sequenceFiles = import.meta.glob('./sequences/**/*.tsx', { eager: true });

type SequenceModule = { default: ComponentType };

function sequencePath(persona: PersonaID, memoryId: MemoryID): string {
  const folder = persona[0].toUpperCase() + persona.slice(1);
  return `./sequences/${folder}/Memory${memoryId.slice(4)}.tsx`;
}

export function MemoryView() {
  const { activePersona, selectedMemoryID } = usePersona();
  if (!activePersona) return null;
  const memory = memoriesData[activePersona].find(({ id }) => id === selectedMemoryID);
  if (!memory) return null;

  const SelectedMemory = (
    sequenceFiles[sequencePath(activePersona, selectedMemoryID)] as SequenceModule | undefined
  )?.default;

  return (
    <main className="memory-view" aria-label={`${memory.title} memory`}>
      {SelectedMemory ? (
        <SelectedMemory />
      ) : (
        <section className="memory-view__placeholder">
          <span>MEMORY UNAVAILABLE</span>
          <h1>{memory.title}</h1>
          <p>This genetic memory has not been implemented yet.</p>
        </section>
      )}
    </main>
  );
}

const WIDTH = 380,
  HEIGHT = 150,
  CY = HEIGHT / 2,
  RADIUS_Y = 46,
  LEFT = 32,
  RIGHT = WIDTH - LEFT;

type HelixProps = {
  onSelectMemory: (memoryId: MemoryID) => void;
};

export function HelixNav({ onSelectMemory }: HelixProps) {
  const { activePersona, selectedMemoryID } = usePersona(),
    [hoveredMemoryId, setHoveredMemoryId] = useState<string | null>(null),
    [phase, setPhase] = useState(0);

  useEffect(() => {
    let animFrameId: number;
    const animate = () => {
      setPhase((prev) => (prev + 0.01) % (Math.PI * 2)); // The decimal value controls the rotationspeed
      animFrameId = requestAnimationFrame(animate);
    };
    animFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameId);
  }, []);

  if (!activePersona) return null;

  const memories = memoriesData[activePersona] as { id: MemoryID; title: string }[];
  const available = new Set(Object.keys(sequenceFiles));
  const shown = memories.find((memory) => memory.id === (hoveredMemoryId ?? selectedMemoryID)),
    shownAvailable = shown ? available.has(sequencePath(activePersona, shown.id)) : false;
  const style = {
    '--helix-accent': personaData.personas[activePersona].accent,
  } as CSSProperties;

  return (
    <aside className="memory-helix" style={style} aria-label="Genetic memory navigation">
      <div className={`memory-helix__title${shownAvailable ? '' : ' is-unavailable'}`}>
        HELIX // {shown?.id ?? '--'}
      </div>
      <div className="memory-helix__visual">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Six selectable memory strands">
          {memories.map((memory, index) => {
            const waveOffset = index * 0.75; // Left-to-Right propagation wave phase delay
            const angle = phase - waveOffset; // Subtraction causes the wave rotation to initiate on the left and flow rightwards
           
            const x = LEFT + (index / Math.max(memories.length - 1, 1)) * (RIGHT - LEFT);
            const y1 = CY - Math.cos(angle) * RADIUS_Y, y2 = CY + Math.cos(angle) * RADIUS_Y,
              z1 = Math.sin(angle), z2 = -Math.sin(angle); // Compute 3D positions

            const r1 = 6.5 + z1 * 2.5, r2 = 6.5 + z2 * 2.5;
            const op1 = 0.4 + (z1 + 1) * 0.3, op2 = 0.4 + (z2 + 1) * 0.3; // 3D depth perspective attributes

            const isAvailable = available.has(sequencePath(activePersona, memory.id)),
              isSelected = memory.id === selectedMemoryID && isAvailable,
              isHighlighted = isSelected || memory.id === hoveredMemoryId;

            const className = [
              'memory-helix__strand',
              isAvailable ? '' : 'memory-helix__strand--unavailable',
              isSelected ? 'memory-helix__strand--selected' : '',
              isHighlighted ? 'memory-helix__strand--highlighted' : '',
            ].filter(Boolean).join(' ');

            return (
              <g className={className} key={memory.id}>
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
          {memories.map((memory, index) => {
            return (
              <button
                key={memory.id}
                type="button"
                className={memory.id === selectedMemoryID && available.has(sequencePath(activePersona, memory.id)) ? 'is-selected' : ''}
                style={{ left: `${((LEFT + (index / Math.max(memories.length - 1, 1)) * (RIGHT - LEFT)) / WIDTH) * 100}%` }}
                aria-label={`Select memory: ${memory.title}`}
                aria-pressed={memory.id === selectedMemoryID}
                onClick={() => onSelectMemory(memory.id)}
                onFocus={() => setHoveredMemoryId(memory.id)}
                onBlur={() => setHoveredMemoryId(null)}
                onMouseEnter={() => setHoveredMemoryId(memory.id)}
                onMouseLeave={() => setHoveredMemoryId(null)}
              />
            );
          })}
        </div>
      </div>
      <div className={`memory-helix__label${shownAvailable ? '' : ' is-unavailable'}`} aria-live="polite">
        {shown ? shown.title : 'Select a memory'}
      </div>
    </aside>
  );
}

export function Helix() {
  const { setSelectedMemoryID } = usePersona();

  const selectMemory = (memoryId: MemoryID) => {
    setSelectedMemoryID(memoryId);
  };

  return (
    <>
      <MemoryView />
      <HelixNav onSelectMemory={selectMemory} />
    </>
  );
}