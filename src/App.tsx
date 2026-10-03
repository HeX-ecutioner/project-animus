import { AnimatePresence } from 'framer-motion';
import { Loading } from './components/Loading';
import { SelectPersona } from './components/SelectPersona';
import { AppProviders, useAnimus, usePersona } from './context';
import type { PersonaId } from './types';

type Persona = PersonaId | null;

function PlaceholderScreen({ persona, onReset }: { persona: Persona; onReset: () => void }) {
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
          Active Persona: <span className="underline decoration-white/30">{persona ?? 'NONE'}</span>
        </h1>
        <p className="text-xs text-white/40 tracking-wider">
          Persona selection complete. Portfolio not yet implemented.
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
  const { activePersona, selectPersona } = usePersona();

  return (
    <>
      <AnimatePresence mode="wait">
        {lifecycle === 'loading' && (
          <Loading
            key="loading"
            onComplete={completeBoot}
          />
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

      {lifecycle === 'main' && (
        <PlaceholderScreen
          persona={activePersona}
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