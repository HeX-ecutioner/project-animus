import { useEffect, useRef, useState, type ReactNode } from 'react';
interface FullscreenGateProps {
  onContinue?: () => void;
  children?: ReactNode;
}

const checkIsFullscreen = () => {
  if (typeof window === 'undefined') return false;
  // 1. Standard HTML5 Fullscreen API check
  if (document.fullscreenElement) return true;
  // 2. CSS Media Query check (triggers instantly on F11 in Chrome, Brave, Edge, Firefox)
  if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
  // 3. Relaxed dimension check (accounts for high-DPI display scaling & OS taskbars)
  const heightDiff = Math.abs(window.innerHeight - window.screen.height),
    widthDiff = Math.abs(window.innerWidth - window.screen.width),
    outerHeightDiff = Math.abs(window.outerHeight - window.screen.height);

  return (heightDiff <= 45 && widthDiff <= 45) || outerHeightDiff <= 25;
};

export default function FullscreenGate({
  onContinue, children,
}: FullscreenGateProps) {
  const [continued, setContinued] = useState(() => checkIsFullscreen());
  const fullscreenCheckRef = useRef<number | null>(null);

  useEffect(() => {
    if (continued) return;
    const continueIfFullscreen = () => {
      if (checkIsFullscreen()) {
        setContinued(true); onContinue?.();
        if (fullscreenCheckRef.current !== null) {
          window.clearInterval(fullscreenCheckRef.current);
          fullscreenCheckRef.current = null;
        }
      }
    };

    continueIfFullscreen(); // Initial check on mount
    const mediaQuery = window.matchMedia('(display-mode: fullscreen)'); // Listen to media query changes (F11 toggle)
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) continueIfFullscreen();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F11' || event.code === 'F11') {
        let attempts = 0;
        if (fullscreenCheckRef.current !== null) window.clearInterval(fullscreenCheckRef.current);
        fullscreenCheckRef.current = window.setInterval(() => { // Poll screen metrics while browser completes transition
          attempts += 1;
          continueIfFullscreen();
          if (attempts >= 30) {
            window.clearInterval(fullscreenCheckRef.current!);
            fullscreenCheckRef.current = null;
          }
        }, 100);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', continueIfFullscreen);
    window.addEventListener('resize', continueIfFullscreen);

    if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', handleMediaChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', continueIfFullscreen);
      window.removeEventListener('resize', continueIfFullscreen);
      if (mediaQuery.removeEventListener) mediaQuery.removeEventListener('change', handleMediaChange);
      if (fullscreenCheckRef.current !== null) {
        window.clearInterval(fullscreenCheckRef.current);
        fullscreenCheckRef.current = null;
      }
    };
  }, [continued, onContinue]);

  const handleOverlayClick = () => {
    if (!checkIsFullscreen() && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { });
  };

  if (continued) return <>{children}</>;
  return (
    <main onClick={handleOverlayClick} style={{ zIndex: 100 }}
      className="fixed inset-0 bg-[#040507] text-white flex flex-col items-center justify-center p-6 select-none font-mono cursor-pointer"
    >
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded text-[10px] tracking-[0.25em] text-white/50 uppercase">
          PROJECT ANIMUS // SYSTEM INITIALIZATION
        </div>

        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">Fullscreen Required</h1>
        <p className="text-xs text-white/40 tracking-wider">Press <span className="text-white/70 font-semibold">F11</span> or click anywhere to enter fullscreen</p>
      </div>
    </main>
  );
}