// THIS COMPONENT IS CURRENTLY UNUSED

import { useEffect, useRef } from 'react';

interface FullscreenGateProps {
  onContinue: () => void;
}

export default function FullscreenGate({
  onContinue,
}: FullscreenGateProps) {
  const continued = useRef(false);

  useEffect(() => {
    const alreadyFullscreen =
      Math.abs(window.outerWidth - window.screen.width) <= 10 &&
      Math.abs(window.outerHeight - window.screen.height) <= 10;

    if (alreadyFullscreen) {
      continued.current = true;
      onContinue();
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'F11' || continued.current) {
        return;
      }

      continued.current = true;

      window.setTimeout(onContinue, 100);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onContinue]);

  return (
    <main
      className="fixed inset-0 bg-[#040507] text-white flex flex-col items-center justify-center p-6 select-none font-mono"
      style={{ zIndex: 100 }}
    >
      <div className="max-w-md w-full text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded text-[10px] tracking-[0.25em] text-white/50 uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
          PROJECT ANIMUS // SYSTEM INITIALIZATION
        </div>

        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">
          Fullscreen Required
        </h1>

        <p className="text-xs text-white/40 tracking-wider">
          Press <span className="text-white/70">F11</span> to enter fullscreen.
        </p>

        <div className="pt-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-widest border border-white/20 bg-white/5 text-white/50 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
            Awaiting F11
          </div>
        </div>
      </div>
    </main>
  );
}