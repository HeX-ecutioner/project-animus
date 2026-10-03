import { AnimatePresence } from 'framer-motion';
import { Loading } from './components/Loading';
import { AppProviders, useAnimus } from './context';

function PlaceholderScreen() {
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
          Loading Complete
        </h1>

        <p className="text-xs text-white/40 tracking-wider">
          Next destination not yet implemented.
        </p>
      </div>
    </main>
  );
}

function AppContent() {
  const { lifecycle, completeBoot } = useAnimus();

  return (
    <>
      <AnimatePresence mode="wait">
        {lifecycle === 'loading' && (
          <Loading
            key="loading"
            onComplete={completeBoot}
          />
        )}
      </AnimatePresence>

      {lifecycle === 'persona-selection' && <PlaceholderScreen />}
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