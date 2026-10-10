import { useState, type CSSProperties } from 'react';
import { usePersona } from '../context';
import type { MemoryID } from '../types';
import personaData from '../data/personas.json';
import memoriesData from '../data/memories.json';
import './styles/Helix.css';

const sequenceFiles = import.meta.glob('./sequences/**/*.tsx', { eager: true });

const WIDTH = 360,
  HEIGHT = 120,
  TOP = 18,
  BOTTOM = HEIGHT - TOP,
  LEFT = 28,
  RIGHT = WIDTH - LEFT;

type HelixProps = {
  onSelectMemory: (memoryId: MemoryID) => void;
};

export function Helix({ onSelectMemory }: HelixProps) {
  const { activePersona, selectedMemoryID } = usePersona();
  const [hoveredMemoryId, setHoveredMemoryId] = useState<string | null>(null);
  if (!activePersona) return null;

  const memories = memoriesData[activePersona] as { id: MemoryID; title: string }[];
  const available = new Set(Object.keys(sequenceFiles));
  const sequencePath = (memoryId: MemoryID) => {
    const folder = activePersona[0].toUpperCase() + activePersona.slice(1);
    return `./sequences/${folder}/Memory${memoryId.slice(4)}.tsx`;
  };
  const shown = memories.find((memory) => memory.id === (hoveredMemoryId ?? selectedMemoryID));
  const shownAvailable = shown ? available.has(sequencePath(shown.id)) : false;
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
            const x = LEFT + (index / Math.max(memories.length - 1, 1)) * (RIGHT - LEFT);
            const isAvailable = available.has(sequencePath(memory.id));
            const isSelected = memory.id === selectedMemoryID && isAvailable;
            const isHighlighted = isSelected || memory.id === hoveredMemoryId;
            const className = [
              'memory-helix__strand',
              isAvailable ? '' : 'memory-helix__strand--unavailable',
              isSelected ? 'memory-helix__strand--selected' : '',
              isHighlighted ? 'memory-helix__strand--highlighted' : '',
            ].filter(Boolean).join(' ');
            return (
              <g className={className} key={memory.id}>
                <line x1={x} y1={TOP} x2={x} y2={BOTTOM} />
                <circle cx={x} cy={TOP} r="5" />
                <circle cx={x} cy={BOTTOM} r="5" />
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
                className={memory.id === selectedMemoryID && available.has(sequencePath(memory.id)) ? 'is-selected' : ''}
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