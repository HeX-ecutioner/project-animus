import { AnimatePresence } from 'framer-motion';
import { AppProviders, useAnimus, usePersona } from './context';
import FullscreenGate from './components/FullscreenGate';
import { Loading } from './components/Loading';
import { SelectPersona } from './components/SelectPersona';
import { Helix } from './components/Helix';
import { Shifter } from './components/Shifter';
import { Pigeon } from './components/Pigeon';

function AppContent() {
  const { lifecycle, setLifecycle, completeBoot } = useAnimus(),
    { activePersona, selectPersona } = usePersona();
  return (
    <>
      <AnimatePresence mode="wait">
        {lifecycle === 'loading' && (<Loading key="loading" onComplete={completeBoot} />)}
        {lifecycle === 'persona-selection' && (
          <SelectPersona key="persona" onSelect={(persona) => {
              selectPersona(persona);
              setLifecycle('main');
            }}
          />
        )}
      </AnimatePresence>
      {lifecycle === 'main' && activePersona && (<><Helix /> <Shifter /> <Pigeon /></>)}
    </>
  );
}

export default function App() {
  return (
    <FullscreenGate>
      <AppProviders>
        <AppContent />
      </AppProviders>
    </FullscreenGate>
  );
}