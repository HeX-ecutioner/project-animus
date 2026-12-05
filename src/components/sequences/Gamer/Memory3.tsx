import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import data from '../../../data/assassins.json';
import logo from '../../../assets/aclogo.webp';
import './styles/Memory3.css';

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
    [cache.entries]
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
    <section className="ac-root" aria-label="Assassin's Creed chronological lineage">
      {!isReady ? (
        <div className="ac-sync" role="status" aria-live="polite">
          <span className="ac-sync-label">SYNCHRONIZING GENETIC MEMORIES — {cache.ready}/{LOADERS.length}</span>
          <span className="ac-sync-track"><span className="ac-sync-progress" style={{ width: `${LOADERS.length ? (cache.ready / LOADERS.length) * 100 : 100}%` }} /></span>
        </div>
      ) : (
        <>
          <div className="ac-visual-layers" aria-hidden="true">
            {slices.map((a, i) => {
              const on = sel.active === i, closing = sel.last === i && !on, dim = sel.active !== null && !on;
              return (
                <motion.div key={a.id} className="ac-visual-slice" style={{ zIndex: on ? 25 : closing ? 24 : i + 1, willChange: on || closing ? 'clip-path' : 'auto' }}
                  initial={{ clipPath: reduced ? a.polygons.expanded : a.polygons.collapsed }}
                  animate={{ clipPath: on ? 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)' : a.polygons.expanded, opacity: dim ? 0.86 : 1, filter: dim ? 'brightness(0.55)' : 'brightness(1)' }}
                  transition={reduced ? { duration: 0.1 } : { duration: 0.72, ease: EASE, delay: sel.active === null && !closing ? i * 0.045 : 0 }}
                  onAnimationComplete={() => closing && setSel((s) => (s.last === i ? { ...s, last: null } : s))}>
                  <img src={a.imageSrc} alt="" className="ac-slice-img" draggable={false} />
                  <div className="ac-slice-shade" />
                </motion.div>
              );
            })}
          </div>

          <div className="ac-hit-strips">
            {slices.map((a, i) => (
              <button key={a.id} type="button" className="ac-hit-strip" style={{ clipPath: a.polygons.expanded }}
                onPointerDown={(e) => { if (e.button === 0) { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); select(i); } }}
                onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onBlur={release} onKeyUp={release}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } }}/>
            ))}
          </div>

          {!active ? (
            <div className="ac-lineage">
              <img src={logo} alt="" aria-hidden="true" className="ac-center-logo" draggable={false} />
              <div className="ac-lineage-heading"><span className="ac-lineage-rule" /><h1>ASSASSIN&apos;S CREED</h1><span className="ac-lineage-rule" /></div>
              <p className="ac-lineage-quote">Nothing is True. Everything is Permitted.</p>
              <p className="ac-lineage-copy">CHRONOLOGICAL LINEAGE · 431 BCE — {new Date().getFullYear()} CE</p>
              <p className="ac-lineage-instruction">CLICK AND HOLD A SLICE TO EXPLORE</p>
            </div>
          ) : timeline && (
            <>
              <aside className="ac-metadata">
                <h2 className="ac-metadata-name">{active.fullName}</h2>
                <p className="ac-metadata-quote">“{active.quote}”</p>
                <div className="ac-metadata-detail">
                  <p className="ac-metadata-summary">{active.summary}</p>
                  <p className="ac-metadata-weapon"><span>SIGNATURE ARMAMENT</span>{active.weapon}</p>
                </div>
              </aside>
              <aside className="ac-timeline" aria-label={`${active.epoch}: ${active.game}`} style={{ '--mid': `${timeline.pos}%` } as CSSProperties}>
                <div className="ac-timeline-rail" />
                <div className="ac-timeline-markers">
                  <div className="ac-timeline-marker" style={{ '--x': `${timeline.pos}%` } as CSSProperties}>
                    <span className="ac-timeline-dot" aria-hidden="true" />
                    <span className="ac-timeline-year">{timeline.label}</span>
                    <span className="ac-timeline-arrow" aria-hidden="true">↓</span>
                  </div>
                </div>
                <div className="ac-timeline-game">{active.game}</div>
              </aside>
            </>
          )}
        </>
      )}
    </section>
  );
}