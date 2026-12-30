import { lazy, Suspense, useEffect, useRef, useState, type ComponentType, type CSSProperties, type LazyExoticComponent } from 'react';
import { usePersona } from '../../context';
import type { PersonaID } from '../../types';

type GameID = 'snake' | 'tetris' | 'sokoban';

const games: Record<GameID, { label: string; load: () => Promise<{ default: ComponentType }> }> = {
  snake: { label: 'SNAKE', load: () => import('./games/Snake') },
  tetris: { label: 'TETRIS', load: () => import('./games/Tetris') },
  sokoban: { label: 'SOKOBAN', load: () => import('./games/Sokoban') },
};
const lazyGames: Record<GameID, LazyExoticComponent<ComponentType>> = {
  snake: lazy(games.snake.load),
  tetris: lazy(games.tetris.load),
  sokoban: lazy(games.sokoban.load),
};

const accents: Record<PersonaID, string> = {
  professional: '#3b82f6',
  casual: '#f97316',
  gamer: '#22c55e',
};

export function HiddenGames({ onDiscover, onActivityChange }: { onDiscover: () => void; onActivityChange: (active: boolean) => void }) {
  const { activePersona, isShifterActive } = usePersona();
  const [activeGame, setActiveGame] = useState<GameID | null>(null);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(0);

  useEffect(() => {
    let buffer = '';
    let resetTimer = 0;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || isShifterActive) return;
      const target = event.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable || target.closest?.('[contenteditable="true"]'))) return;
      if (event.key.length !== 1 || !/[a-z]/i.test(event.key)) return;
      buffer = `${buffer}${event.key.toLowerCase()}`.slice(-12);
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => { buffer = ''; }, 1400);
      const match = (Object.keys(games) as GameID[]).find((id) => buffer.endsWith(id));
      if (match) {
        buffer = '';
        window.clearTimeout(closeTimer.current);
        setClosing(false);
        setActiveGame(match);
        onDiscover();
        onActivityChange(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(resetTimer);
      window.clearTimeout(closeTimer.current);
    };
  }, [isShifterActive, onActivityChange, onDiscover]);

  useEffect(() => () => onActivityChange(false), [onActivityChange]);

  if (!activeGame) return null;
  const Game = lazyGames[activeGame];
  const close = () => {
    setClosing(true);
    window.clearTimeout(closeTimer.current);
    onActivityChange(false);
    closeTimer.current = window.setTimeout(() => {
      setActiveGame(null);
    }, 140);
  };
  return (
    <div
      data-closing={closing}
      className="group pointer-events-none fixed inset-0 z-100 grid place-items-center p-4.5"
      style={{ '--game-accent': accents[activePersona ?? 'professional'] } as CSSProperties}
    >
      <section
        className="pointer-events-auto max-h-[min(92vh,680px)] w-[min(94vw,520px)] overflow-hidden border border-[color-mix(in_srgb,var(--game-accent),#111_55%)] bg-[#080a0d] font-mono shadow-[0_0_0_1px_#000,0_12px_48px_#000b,0_0_24px_color-mix(in_srgb,var(--game-accent),transparent_78%)] animate-hidden-game-open group-data-[closing=true]:animate-hidden-game-close motion-reduce:animate-none"
        role="dialog"
        aria-label={`${games[activeGame].label} hidden game`}
      >
        <header className="flex h-8.5 items-center justify-between bg-(--game-accent) pr-2 pl-3 text-[10px] font-extrabold tracking-[0.16em] text-[#050608]">
          <span className="truncate">ANIMUS // {games[activeGame].label}</span>
          <button
            className="cursor-pointer border-0 bg-transparent px-0.75 py-px font-inherit text-[22px] leading-none text-inherit hover:bg-[#0003]"
            type="button"
            onClick={close}
          >
            ×
          </button>
        </header>
        <div className="grid place-items-center p-3 [&_canvas]:block [&_canvas]:h-auto [&_canvas]:max-w-full [&_canvas]:bg-[#050608] [&_canvas]:[image-rendering:pixelated] [&_canvas+.game-help]:mt-2 [&_canvas+.game-help]:mb-0 [&_canvas+.game-help]:text-center [&_canvas+.game-help]:text-[10px] [&_canvas+.game-help]:tracking-[0.08em] [&_canvas+.game-help]:text-[#89909a]">
          {!closing && (
            <Suspense fallback={<div className="px-12.5 py-25 text-[11px] tracking-[0.12em] text-(--game-accent)">LOADING MODULE…</div>}>
              <Game />
            </Suspense>
          )}
        </div>
      </section>
    </div>
  );
}