import { useState, type CSSProperties, type ComponentType } from 'react';
import { usePersona } from '../context';
import type { MemoryID, PersonaID } from '../types';
import personaData from '../data/personas.json';
import memoriesData from '../data/memories.json';
import './styles/Helix.css';

const WIDTH = 360;
const HEIGHT = 120;
const TOP = 18;
const BOTTOM = HEIGHT - TOP;
const LEFT = 28;
const RIGHT = WIDTH - LEFT;

const sequenceFiles = import.meta.glob('./sequences/**/*.tsx', { eager: true });

type SequenceModule = { default: ComponentType };

function sequencePath(persona: PersonaID, memoryId: MemoryID): string {
  const folder = persona[0].toUpperCase() + persona.slice(1);
  return `./sequences/${folder}/Memory${memoryId.slice(4)}.tsx`;
}

export function Helix() {
  const { activePersona, selectedMemoryID, setSelectedMemoryID } = usePersona();
  const [hoveredMemoryId, setHoveredMemoryId] = useState<string | null>(null);
  if (!activePersona) return null;

  const memories = memoriesData[activePersona] as { id: MemoryID; title: string }[];
  const available = new Set(Object.keys(sequenceFiles));
  const selectedMemory = memories.find((memory) => memory.id === selectedMemoryID);
  const selectedAvailable = selectedMemory
    ? available.has(sequencePath(activePersona, selectedMemory.id))
    : false;
  const activeMemoryID = selectedAvailable ? selectedMemoryID : null;
  const shown = memories.find((memory) => memory.id === (hoveredMemoryId ?? activeMemoryID));
  const selectedPath = activeMemoryID
    ? sequencePath(activePersona, activeMemoryID)
    : null;
  const SelectedMemory = selectedPath
    ? (sequenceFiles[selectedPath] as SequenceModule | undefined)?.default
    : undefined;
  const style = {
    '--helix-accent': personaData.personas[activePersona].accent,
  } as CSSProperties;

  return (
    <>
      <main className="memory-content">
        {SelectedMemory ? (
          <SelectedMemory />
        ) : (
          <div className="memory-content__empty">
            <span>MEMORY LINK // STANDBY</span>
            <strong>{selectedMemory?.title ?? 'NO MEMORY SELECTED'}</strong>
            <p>Select an available strand to synchronize this memory.</p>
          </div>
        )}
      </main>
      <aside className="memory-helix" style={style} aria-label="Genetic memory navigation">
        <div className="memory-helix__title">HELIX // {shown?.id ?? '--'}</div>
        <div className="memory-helix__visual">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Six selectable memory strands">
          {memories.map((memory, index) => {
            const x = LEFT + (index / Math.max(memories.length - 1, 1)) * (RIGHT - LEFT);
            const isAvailable = available.has(sequencePath(activePersona, memory.id));
            const isSelected = memory.id === activeMemoryID;
            const isHighlighted = isSelected || memory.id === hoveredMemoryId;
            return (
              <g className={`memory-helix__strand${isSelected ? ' memory-helix__strand--selected' : ''}${isHighlighted ? ' memory-helix__strand--highlighted' : ''}${!isAvailable ? ' memory-helix__strand--unavailable' : ''}`} key={memory.id}>
                <line x1={x} y1={TOP} x2={x} y2={BOTTOM} />
                <circle cx={x} cy={TOP} r="5" />
                <circle cx={x} cy={BOTTOM} r="5" />
              </g>
            );
          })}
        </svg>
        <div className="memory-helix__buttons">
          {memories.map((memory, index) => {
            const isAvailable = available.has(sequencePath(activePersona, memory.id));
            return (
              <button
                key={memory.id}
                type="button"
                disabled={!isAvailable}
                className={memory.id === activeMemoryID ? 'is-selected' : ''}
                style={{ left: `${((LEFT + (index / Math.max(memories.length - 1, 1)) * (RIGHT - LEFT)) / WIDTH) * 100}%` }}
                aria-label={`${isAvailable ? 'Select' : 'Unavailable'} memory: ${memory.title}`}
                aria-pressed={memory.id === activeMemoryID}
                onClick={() => setSelectedMemoryID(memory.id)}
                onFocus={() => setHoveredMemoryId(memory.id)}
                onBlur={() => setHoveredMemoryId(null)}
                onMouseEnter={() => setHoveredMemoryId(memory.id)}
                onMouseLeave={() => setHoveredMemoryId(null)}
              />
            );
          })}
        </div>
        </div>
        <div className="memory-helix__label" aria-live="polite">
          {shown ? shown.title : 'Select an available memory'}
        </div>
      </aside>
    </>
  );
}
