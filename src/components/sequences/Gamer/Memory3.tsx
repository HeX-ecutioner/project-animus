import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import data from '../../../data/assassins.json';
import logo from '../../../assets/aclogo.webp';

interface Assassin { id: string; fullName: string; epoch: string; game: string; quote: string; weapon: string; summary: string; }

const ASSASSINS: Assassin[] = data;
const IDS = new Set(ASSASSINS.map((a) => a.id));
const LOADERS = Object.entries(import.meta.glob<string>('../../../assets/assassins/*.{jpg,jpeg,png,webp,avif}', { import: 'default' }))
  .flatMap(([p, load]) => { const id = p.split('/').pop()!.replace(/\.[^.]+$/, ''); return IDS.has(id) ? [{ id, load }] : []; });
const EASE = [0.16, 1, 0.3, 1] as const;

async function optimizeImage(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const bmp = await createImageBitmap(await res.blob());
  try {
    const w = Math.max(1, Math.min(bmp.width, Math.round(innerWidth * Math.min(devicePixelRatio || 1, 1.5)))),
      h = Math.max(1, Math.round((bmp.height * w) / bmp.width)),
      c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });

    const ctx = c.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
    if (!ctx) throw new Error('2D context unavailable');
    ctx.drawImage(bmp, 0, 0, w, h);
    const blob = 'convertToBlob' in c ? await c.convertToBlob({ type: 'image/webp', quality: 0.88 })
      : await new Promise<Blob>((ok, err) => c.toBlob((b) => (b ? ok(b) : err(new Error('WebP encode failed'))), 'image/webp', 0.88));
    return URL.createObjectURL(blob);
  } finally { bmp.close(); }
}

const slicePolygons = (i: number, n: number) => {
  const s = 1.25, step = (100 + s * 2) / n, l = -s + i * step - (i ? 0.04 : 0), r = -s + (i + 1) * step + (i < n - 1 ? 0.04 : 0);
  const pt = (x: number, y: number) => `${x.toFixed(3)}% ${y}%`, tl = pt(l + s, 0), tr = pt(r + s, 0), br = pt(r - s, 100), bl = pt(l - s, 100);
  return { collapsed: `polygon(${tl},${tl},${bl},${bl})`, expanded: `polygon(${tl},${tr},${br},${bl})` };
};

const parseTimeline = (epoch: string) => {
  const label = epoch.trim(), [, y, p] = label.match(/^(\d+)\s*(BCE|CE)$/) ?? [],
    pos = y && p ? Math.max(0, Math.min(100, (((+y * (p === 'BCE' ? -1 : 1)) + 431) / (new Date().getFullYear() + 431)) * 100)) : 50;
  return { label, pos };
};

export default function GamerMemory3() {
  const reduced = useReducedMotion(),
    [sel, setSel] = useState<{ active: number | null; last: number | null }>({ active: null, last: null }),
    [cache, setCache] = useState<{ entries: Record<string, string>; ready: number; done: number }>({ entries: {}, ready: 0, done: 0 });

  useEffect(() => {
    if (!LOADERS.length) return;
    let dead = false, i = 0;
    const urls: string[] = [];
    const run = async () => {
      while (i < LOADERS.length) {
        const { id, load } = LOADERS[i++];
        try {
          const u = await optimizeImage(await load());
          if (dead) URL.revokeObjectURL(u);
          else { urls.push(u); setCache((c) => ({ entries: { ...c.entries, [id]: u }, ready: c.ready + 1, done: c.done + 1 })); }
        } catch (e) { console.error(`Failed to prepare Assassin image "${id}".`, e); if (!dead) setCache((c) => ({ ...c, done: c.done + 1 })); }
      }
    };
    void Promise.all(Array.from({ length: Math.min(3, LOADERS.length) }, run));
    return () => { dead = true; urls.forEach(URL.revokeObjectURL); };
  }, []);

  const slices = useMemo(
    () => ASSASSINS.filter((a) => cache.entries[a.id]).map((a, i, list) => ({ ...a, imageSrc: cache.entries[a.id], polygons: slicePolygons(i, list.length) })),
    [cache.entries],
  );

  const isReady = cache.done === LOADERS.length;
  const active = sel.active !== null ? slices[sel.active] ?? null : null;
  const timeline = active ? parseTimeline(active.epoch) : null;
  const select = useCallback((i: number) => setSel((s) => (s.active === i ? s : { active: i, last: s.active })), []);
  const release = useCallback(() => setSel((s) => (s.active === null ? s : { active: null, last: s.active })), []);

  useEffect(() => {
    const isHudKey = (e: KeyboardEvent) =>
      e.key === 'Shift' || (!e.ctrlKey && !e.altKey && !e.metaKey && /^[hp]$/i.test(e.key));
    const down = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable)) return;
      if (sel.active !== null && isHudKey(e)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (e.key === 'Backspace') { e.preventDefault(); release(); }
      else if (!e.repeat && slices.length && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        const d = e.key === 'ArrowRight' ? 1 : -1;
        setSel((s) => { const n = ((s.active ?? (d > 0 ? -1 : 0)) + d + slices.length) % slices.length; return s.active === n ? s : { active: n, last: s.active }; });
      }
    };
    const up = (e: KeyboardEvent) => {
      if (sel.active !== null && isHudKey(e)) { e.stopImmediatePropagation(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') release();
    };
    window.addEventListener('keydown', down, true); window.addEventListener('keyup', up, true);
    return () => { window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); };
  }, [slices.length, release, sel.active]);

  return (
    <section className="ac-root relative h-dvh w-screen overflow-hidden bg-[#05070b] font-ac-hud text-[#f8fafc] select-none [text-shadow:0_2px_9px_rgba(0,0,0,0.9),0_1px_2px_#000]">
      {!isReady ? (
        <div className="absolute top-1/2 left-1/2 z-20 grid w-[min(340px,calc(100vw-3rem))] -translate-x-1/2 -translate-y-1/2 gap-[0.8rem]" role="status" aria-live="polite">
          <span className="text-center font-ac-hud text-[0.72rem] font-semibold tracking-[0.16em] text-[#eee9dc]/85">
            SYNCHRONIZING GENETIC MEMORY — {LOADERS.length ? Math.round((cache.ready / LOADERS.length) * 100) : 100}%
          </span>
          <span className="h-px overflow-hidden bg-white/20">
            <span className="block h-full bg-[#d8b467] transition-[width] duration-300 ease-in-out motion-reduce:duration-[0.01ms]"
              style={{ width: `${LOADERS.length ? (cache.ready / LOADERS.length) * 100 : 100}%` }} />
          </span>
        </div>
      ) : (
        <>
          <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
            {slices.map((a, i) => {
              const on = sel.active === i, closing = sel.last === i && !on, dim = sel.active !== null && !on;
              return (
                <motion.div className="absolute inset-0 bg-[#0b0f17]"
                  key={a.id} style={{ zIndex: on ? 25 : closing ? 24 : i + 1, willChange: on || closing ? 'clip-path' : 'auto' }}
                  initial={{ clipPath: reduced ? a.polygons.expanded : a.polygons.collapsed }}
                  animate={{ clipPath: on ? 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)' : a.polygons.expanded, opacity: dim ? 0.86 : 1, filter: dim ? 'brightness(0.55)' : 'brightness(1)' }}
                  transition={reduced ? { duration: 0.1 } : { duration: 0.72, ease: EASE, delay: sel.active === null && !closing ? i * 0.045 : 0 }}
                  onAnimationComplete={() => closing && setSel((s) => (s.last === i ? { ...s, last: null } : s))}>
                  <img src={a.imageSrc} alt="" className="h-full w-full object-cover [object-:50%_20%] brightness-92 contrast-104" draggable={false} />
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(5,7,11,0.76),rgba(5,7,11,0.08)_42%,rgba(5,7,11,0.18))]" />
                </motion.div>
              );
            })}
          </div>

          <div className="absolute inset-x-0 top-0 bottom-26.25 z-35">
            {slices.map((a, i) => (
              <button className="absolute inset-0 touch-none cursor-grab bg-transparent active:cursor-grabbing focus-visible:outline focus-visible:outline-white/60 focus-visible:-outline-offset-2"
                key={a.id} type="button" style={{ clipPath: a.polygons.expanded }}
                onPointerDown={(e) => { if (e.button === 0) { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); select(i); } }}
                onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onBlur={release} onKeyUp={release}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } }} />
            ))}
          </div>

          {!active ? (
            <div className="pointer-events-none fixed inset-0 z-38 grid place-items-center content-center gap-[0.45rem] px-4 text-center">
              <img className="mb-20 max-h-[28vh] w-[min(300px,40vw)] object-contain opacity-92 brightness-0 invert drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
                src={logo} aria-hidden="true" draggable={false} />
              <div className="flex w-full items-center justify-center gap-[clamp(0.8rem,2vw,1.8rem)] max-[800px]:gap-[0.7rem]">
                <span className="h-px w-[clamp(42px,9vw,132px)] bg-[#d8b467] shadow-[0_0_8px_rgba(216,180,103,0.65)] max-[800px]:w-[clamp(24px,8vw,64px)]" />
                <h1 className=" font-ac-display text-[clamp(1.5rem,3vw,2.45rem)] font-semibold tracking-[0.08em] text-white max-[480px]:text-[1.3rem]">ASSASSIN&apos;S CREED</h1>
                <span className="h-px w-[clamp(42px,9vw,132px)] bg-[#d8b467] shadow-[0_0_8px_rgba(216,180,103,0.65)] max-[800px]:w-[clamp(24px,8vw,64px)]" />
              </div>
              <p className="font-ac-serif text-[clamp(1.05rem,1.6vw,1.35rem)] italic text-white/96 max-[480px]:text-[0.95rem]">Nothing is True. Everything is Permitted.</p>
              <p className=" font-ac-hud text-[0.68rem] font-semibold tracking-[0.2em] text-[#f8f6ef]/85 max-[800px]:text-[0.58rem] max-[800px]:tracking-[0.14em]">CHRONOLOGICAL LINEAGE · 431 BCE — {new Date().getFullYear()} CE</p>
              <p className="mt-[0.2rem] font-ac-hud text-[0.68rem] font-semibold tracking-[0.2em] text-[#d8b467] max-[800px]:text-[0.58rem] max-[800px]:tracking-[0.14em]">CLICK AND HOLD A SLICE TO EXPLORE</p>
            </div>
          ) : timeline && (
            <>
              <aside className="ac-metadata pointer-events-none fixed bottom-[6em] left-[clamp(1.4rem,5vw,5rem)] z-40 w-[min(740px,54vw)] text-[#f8fafc] [text-shadow:0_2px_18px_rgba(0,0,0,0.85)] max-[800px]:bottom-26 max-[800px]:left-5 max-[800px]:w-[calc(100vw-2.5rem)]">
                <h2 className=" font-ac-display text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.05] font-semibold tracking-[0.03em] max-[480px]:text-[clamp(1.7rem,8vw,2.3rem)]">{active.fullName}</h2>
                <p className="mt-[0.45rem] max-w-[50ch] font-ac-serif text-[clamp(1.1rem,1.6vw,1.4rem)] italic text-[#f8f6ef]/96">“{active.quote}”</p>
                <div className="mt-4 flex max-w-215 items-start gap-5 max-[800px]:block">
                  <p className="max-w-[48ch] font-ac-hud text-[0.9rem] leading-[1.55] font-medium text-[#e2e8f0]/92 max-[480px]:text-[0.8rem]">{active.summary}</p>
                  <p className=" max-w-[30ch] shrink-0 border-l border-[#d8b467]/80 pl-4 font-ac-hud text-[0.8rem] leading-[1.45] font-semibold text-[#f8f6ef]/92 max-[800px]:mt-[0.65rem]">
                    <span className="mb-1 block text-[0.65rem] tracking-[0.16em] text-[#d8b467]">SIGNATURE ARMAMENT</span>
                    {active.weapon}
                  </p>
                </div>
              </aside>
              <aside className="@container pointer-events-none fixed right-[clamp(1.4rem,5vw,5rem)] bottom-[6em] z-40 box-border w-[min(430px,34vw)] pr-3 text-[#f8fafc] [text-shadow:0_2px_12px_rgba(0,0,0,0.9)] max-[800px]:right-5 max-[800px]:bottom-6 max-[800px]:w-[calc(100vw-2.5rem)]">
                <div className="relative h-0.5 bg-[#d8b467]/55">
                  <span className="absolute top-1/2 box-border h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-[1.5px] border-[#f7df9c] bg-[#d8b467] shadow-[0_0_10px_rgba(216,180,103,0.85)]"
                    style={{ left: `${timeline.pos}%` }} aria-hidden="true" />
                </div>
                <div className="relative mt-[0.55rem] h-9">
                  <div className="absolute top-0 grid w-max -translate-x-1/2 justify-items-center"
                    style={{ left: `${timeline.pos}%` }}>
                    <span className="whitespace-nowrap font-ac-hud text-[0.76rem] font-bold tracking-[0.12em] text-[#f0d48f]">{timeline.label}</span>
                    <span className="text-[0.95rem] leading-none text-[#d8b467]" aria-hidden="true">↓</span>
                  </div>
                </div>
                <div className="relative mt-[0.2rem] w-max max-w-full whitespace-nowrap font-ac-display text-[clamp(0.84rem,1.15vw,1.05rem)] font-semibold tracking-[0.04em] text-white/96"
                  style={{ left: `${timeline.pos}%`, transform: `translateX(clamp(-${timeline.pos}cqw, -50%, ${100 - timeline.pos}cqw - 100%))` }}>
                  {active.game}
                </div>
              </aside>
            </>
          )}
        </>
      )}
    </section>
  );
}