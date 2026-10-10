import { AnimatePresence } from 'framer-motion';
import { AppProviders, useAnimus, usePersona } from './context';
import type { PersonaID, MemoryID } from './types';
import { Loading } from './components/Loading';
import { SelectPersona } from './components/SelectPersona';

type Persona = PersonaID | null;
type Memory = MemoryID | null;

const MEMORY_PLACEHOLDERS: Record<MemoryID, string> = {
  'mem-1': 'Memory 01 // First memory placeholder',
  'mem-2': 'Memory 02 // Second memory placeholder',
  'mem-3': 'Memory 03 // Third memory placeholder',
  'mem-4': 'Memory 04 // Fourth memory placeholder',
  'mem-5': 'Memory 05 // Fifth memory placeholder',
  'mem-6': 'Memory 06 // Sixth memory placeholder',
};

function PlaceholderScreen({
  persona,
  memory,
  onReset,
}: {
  persona: Persona;
  memory: Memory;
  onReset: () => void;
}) {
  return (
    <main
      className="fixed inset-0 bg-[#040507] text-white flex flex-col items-center justify-center p-6 select-none font-mono"
      style={{ zIndex: 50 }}
    >
      <div className="max-w-md w-full text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded text-[10px] tracking-[0.25em] text-white/50 uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
          ANIMUS PROTOCOL // DESTINATION PLACEHOLDER
        </div>

        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">
          Active Persona:{' '}
          <span className="underline decoration-white/30">
            {persona ?? 'NONE'}
          </span>
        </h1>

        <div className="mt-8 border border-white/10 bg-white/[0.03] rounded-lg p-6 space-y-3">
          <p className="text-[10px] text-white/40 tracking-[0.25em] uppercase">
            Current Memory
          </p>

          <h2 className="text-lg font-bold uppercase tracking-wider">
            {memory ? MEMORY_PLACEHOLDERS[memory] : 'No memory selected'}
          </h2>

          <p className="text-xs text-white/40 tracking-wider">
            Memory content has not yet been implemented.
          </p>
        </div>

        <p className="text-xs text-white/40 tracking-wider">
          Portfolio not yet implemented.
        </p>

        <div className="pt-6">
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2 text-xs uppercase tracking-widest border border-white/20 hover:border-white/50 bg-white/5 hover:bg-white/10 text-white/80 transition-all cursor-pointer rounded"
          >
            ← Re-select Persona
          </button>
        </div>
      </div>
    </main>
  );
}

function AppContent() {
  const { lifecycle, setLifecycle, completeBoot } = useAnimus();

  const {
    activePersona,
    selectPersona,
    selectedMemoryID,
  } = usePersona();

  return (
    <>
      <AnimatePresence mode="wait">
        {lifecycle === 'loading' && (
          <Loading key="loading" onComplete={completeBoot} />
        )}

        {lifecycle === 'persona-selection' && (
          <SelectPersona
            key="persona"
            onSelect={(p) => {
              selectPersona(p);
              setLifecycle('main');
            }}
          />
        )}
      </AnimatePresence>

      {lifecycle === 'main' && activePersona && (
        <PlaceholderScreen
          persona={activePersona}
          memory={selectedMemoryID}
          onReset={() => setLifecycle('persona-selection')}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}