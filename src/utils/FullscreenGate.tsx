import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface FullscreenGateProps {
  onContinue?: () => void;
  children?: ReactNode;
}

const checkIsFullscreen = (): boolean => {
  if (typeof window === 'undefined') return false;
  if (document.fullscreenElement || window.matchMedia('(display-mode: fullscreen)').matches) return true;
  const hDiff = Math.abs(window.innerHeight - window.screen.height);
  const wDiff = Math.abs(window.innerWidth - window.screen.width);
  return (hDiff <= 45 && wDiff <= 45) || Math.abs(window.outerHeight - window.screen.height) <= 25;
};

export default function FullscreenGate({ onContinue, children }: FullscreenGateProps) {
  const [continued, setContinued] = useState(checkIsFullscreen);
  const onContinueRef = useRef(onContinue);
  useEffect(() => { onContinueRef.current = onContinue }, [onContinue]);

  const verifyFullscreen = useCallback(() => {
    if (!checkIsFullscreen()) return false;
    setContinued(prev => {
      if (!prev) onContinueRef.current?.();
      return true;
    });
    return true;
  }, []);

  useEffect(() => {
    if (continued || verifyFullscreen()) return;

    let rafId: number | null = null, pollTimeout: number | null = null;
    const mediaQuery = window.matchMedia('(display-mode: fullscreen)');
    const stopPolling = () => {
      if (pollTimeout !== null) window.clearTimeout(pollTimeout);
      pollTimeout = null;
    };

    const handleSync = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (verifyFullscreen()) stopPolling();
      });
    };

    const handleMedia = (e: MediaQueryListEvent) => e.matches && handleSync();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'F11' && e.code !== 'F11') return;
      stopPolling();
      let attempts = 0;
      const poll = () => {
        if (!verifyFullscreen() && ++attempts < 20) pollTimeout = window.setTimeout(poll, 120);
      };
      pollTimeout = window.setTimeout(poll, 120);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleSync, { passive: true });
    document.addEventListener('fullscreenchange', handleSync);
    mediaQuery.addEventListener?.('change', handleMedia);

    return () => {
      stopPolling();
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleSync);
      document.removeEventListener('fullscreenchange', handleSync);
      mediaQuery.removeEventListener?.('change', handleMedia);
    };
  }, [continued, verifyFullscreen]);

  const handleOverlayClick = () => {
    if (!verifyFullscreen()) document.documentElement.requestFullscreen?.().catch(() => { });
  };

  if (continued) return <>{children}</>;
  return (
    <main className="fixed inset-0 z-[100] text-white flex flex-col items-center justify-center p-6 select-none font-mono cursor-pointer"
      onClick={handleOverlayClick}>
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-lg border border-white/10 bg-[#0a0a0a] shadow-2xl">
        <div className="inline-flex gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded text-[10px] tracking-[0.25em] text-white/50">
          PROJECT ANIMUS // SYSTEM INITIALIZATION
        </div>
        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">Fullscreen Required</h1>
        <p className="text-xs text-white/50 tracking-wider">Press <b>F11</b> or click anywhere to enter fullscreen</p>
      </div>
    </main>
  );
}