import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { useAnimus, usePersona } from '../../context';
import personaData from '../../data/personas.json';
import icon from '../../assets/icons/Bonnie.svg';
import { HiddenGames } from './HiddenGames';
import { Metadata } from './Metadata';
import { RandomCursor } from './RandomCursor';

const DISCOVERED_EVENT = 'animus:easter-egg-discovered';

export function Bonnie() {
  const { lifecycle } = useAnimus();
  const { activePersona, isShifterActive } = usePersona();
  const [discovered, setDiscovered] = useState(false);
  const [acceptingDiscoveries, setAcceptingDiscoveries] = useState(true);
  const [activeEggs, setActiveEggs] = useState<Set<string>>(() => new Set());
  const active = lifecycle === 'main' && activePersona !== null;
  const enabled = active && acceptingDiscoveries;
  const accent = activePersona ? personaData.personas[activePersona].accent : '#fff';
  const discover = useCallback(() => setDiscovered(true), []);
  const setEggActive = useCallback((egg: string, isActive: boolean) => {
    setActiveEggs((current) => {
      const next = new Set(current);
      if (isActive) next.add(egg);
      else next.delete(egg);
      return next;
    });
  }, []);
  const setGameActive = useCallback((isActive: boolean) => setEggActive('game', isActive), [setEggActive]);
  const setMetadataActive = useCallback((isActive: boolean) => setEggActive('metadata', isActive), [setEggActive]);
  const setCursorActive = useCallback((isActive: boolean) => setEggActive('cursor', isActive), [setEggActive]);
  const toggleDiscoveries = useCallback(() => {
    if (acceptingDiscoveries) setActiveEggs(new Set());
    setAcceptingDiscoveries((current) => !current);
  }, [acceptingDiscoveries]);
  const strobing = acceptingDiscoveries && activeEggs.size > 0;

  useEffect(() => {
    window.addEventListener(DISCOVERED_EVENT, discover);
    return () => window.removeEventListener(DISCOVERED_EVENT, discover);
  }, [discover]);

  useEffect(() => {
    if (!active || !discovered || isShifterActive) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable || target.closest?.('[contenteditable="true"]'))) return;
      if (event.key.toLowerCase() === 'b') {
        event.preventDefault();
        toggleDiscoveries();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, discovered, isShifterActive, toggleDiscoveries]);

  return (
    <>
      {enabled && (
        <>
          <HiddenGames onDiscover={discover} onActivityChange={setGameActive} />
          <Metadata onDiscover={discover} onActivityChange={setMetadataActive} />
          <RandomCursor onDiscover={discover} onActivityChange={setCursorActive} />
        </>
      )}
      {active && discovered && (
        <button
          className={`group fixed bottom-[clamp(12px,3vw,30px)] left-[calc(clamp(150px,18vw,208px)+72px)] z-20 inline-flex cursor-pointer items-center gap-2 border bg-black/36 px-2 py-1.5 font-ui-mono text-[9px] leading-[1.4] select-none transition-colors hover:bg-black/55 focus-visible:outline-none max-sm:bottom-3 max-sm:left-61 ${!acceptingDiscoveries ? 'border-white/35 text-white/50' : strobing ? 'border-(--accent) text-(--accent) animate-bonnie-strobe motion-reduce:animate-none' : 'border-(--accent) text-(--accent) shadow-[0_0_10px_color-mix(in_srgb,var(--accent)_30%,transparent)]'}`}
          style={{ '--accent': accent } as CSSProperties}
          type="button"
          aria-label={acceptingDiscoveries ? 'Disable Easter egg discovery' : 'Enable Easter egg discovery'}
          aria-pressed={!acceptingDiscoveries}
          title={acceptingDiscoveries ? 'Disable Easter egg discovery (B)' : 'Enable Easter egg discovery (B)'}
          onClick={toggleDiscoveries}
        >
          <img className={`h-5 w-5 shrink-0 invert ${acceptingDiscoveries ? '' : 'opacity-45'}`} src={icon} alt="" aria-hidden="true" />
          <kbd className={`inline-grid h-4 min-w-4.25 place-items-center rounded-xs border bg-white/8 px-1 font-inherit text-[8px] leading-none ${acceptingDiscoveries ? 'border-(--accent)/50 text-(--accent)' : 'border-white/25 text-white/50'}`}>B</kbd>
        </button>
      )}
    </>
  );
}
