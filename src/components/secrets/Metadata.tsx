import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePersona } from '../../context';
import personaData from '../../data/personas.json';
import packageData from '../../../package.json';

const COMMAND = 'metadata';

export function Metadata({ onDiscover, onActivityChange }: { onDiscover: () => void; onActivityChange: (active: boolean) => void }) {
  const { activePersona, isShifterActive } = usePersona();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const accent = activePersona ? personaData.personas[activePersona].accent : '#3b82f6';
  const close = useCallback(() => { setOpen(false); onActivityChange(false); }, [onActivityChange]);

  useEffect(() => {
    let buffer = '', resetTimer = 0;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || isShifterActive) return;
      const target = event.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable || target.closest?.('[contenteditable="true"]'))) return;
      if (event.key === 'Escape' && open) { event.preventDefault(); close(); buffer = ''; return; }

      if (event.key.length !== 1 || !/[a-z]/i.test(event.key)) return;
      buffer = `${buffer}${event.key.toLowerCase()}`.slice(-COMMAND.length);
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => { buffer = ''; }, 1400);
      if (buffer.endsWith(COMMAND)) {
        buffer = '';
        setOpen(true);
        onDiscover();
        onActivityChange(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(resetTimer);
    };
  }, [close, isShifterActive, onActivityChange, onDiscover, open]);

  useEffect(() => () => onActivityChange(false), [onActivityChange]);

  const style = { '--accent': accent } as CSSProperties;
  const fields = [
    ['PROJECT', packageData.name],
    ['VERSION', `${packageData.version}-${packageData.codename}`],
    ['AUTHOR', packageData.author],
    ['STACK', 'React 19 // TypeScript // Vite'],
    ['MODE', 'STATIC CLIENT-SIDE EXPERIENCE'],
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ac-metadata fixed inset-0 z-9998 grid place-items-center bg-black/75 p-4 font-mono text-white backdrop-blur-sm"
          style={style}
          role="presentation"
          onMouseDown={(event) => event.target === event.currentTarget && close()}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.15 }}
        >
          <motion.section
            className="w-[min(92vw,520px)] border border-(--accent)/55 bg-[#080a0d] shadow-[0_0_32px_color-mix(in_srgb,var(--accent),transparent_76%)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="metadata-title"
            initial={reduceMotion ? false : { y: 8, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={reduceMotion ? { y: 0, scale: 1 } : { y: 8, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.15 }}
          >
            <header className="flex items-center justify-between border-b border-white/12 bg-white/4 px-4 py-3">
              <div>
                <div className="text-[9px] tracking-[0.18em] text-(--accent)">ANIMUS // SYSTEM TERMINAL</div>
                <h2 id="metadata-title" className="mt-1 text-xs font-bold tracking-[0.12em]">PROJECT METADATA</h2>
              </div>
              <button className="cursor-pointer border border-white/20 bg-transparent px-2 py-1 text-xs text-white/70 hover:border-(--accent) hover:text-white focus-visible:outline-none"
                type="button" onClick={close}>×</button>
            </header>
            <div className="grid gap-3 px-4 py-4 text-[10px] tracking-[0.08em]">
              {fields.map(([label, value]) => (
                <div className="grid grid-cols-[90px_1fr] gap-3" key={label}>
                  <span className="text-white/45">{label}</span>
                  <span className="wrap-break-word text-(--accent)">{value}</span>
                </div>
              ))}
            </div>
            <footer className="border-t border-white/10 px-4 py-2 text-right text-[8px] tracking-[0.12em] text-white/45">
              ESC // CLOSE TERMINAL
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
