import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '@iconify/react';
import skillsData from '../../../data/skills.json';
import personaData from '../../../data/personas.json';
import { getSkillInitials, resolveSkillIcon, type ResolvedIcon, type SkillEntry } from '../../../services/skillicons';
import './styles/Memory5.css';

type Mode = 'fit' | '1:1' | 'custom';
type Category = { id?: string; title: string; skills: SkillEntry[] };

const VARIANTS = ['dossier', 'sticky', 'grid', 'lined'] as const;
const CATEGORIES = skillsData.categories as Category[];
const clamp = (s: number) => Math.max(0.5, Math.min(1.75, s));

function hashString(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return hash >>> 0;
}

function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function SkillChip({ entry }: { entry: SkillEntry }) {
  const name = typeof entry === 'string' ? entry : entry.name;
  const [icon, setIcon] = useState<ResolvedIcon | null>(null);

  useEffect(() => {
    let ok = true;
    resolveSkillIcon(entry).then((r) => ok && setIcon(r));
    return () => { ok = false; };
  }, [entry]);

  return (
    <div className="skill-chip" aria-label={name}>
      {icon?.kind === 'iconify' ? <Icon icon={icon.value} width={22} height={22} />
        : icon?.kind === 'url' ? <img src={icon.value} alt={name} width={22} height={22} draggable={false} onError={() => setIcon(null)} />
          : <span className="skill-chip__badge">{getSkillInitials(name)}</span>}
      <span className="skill-chip__tooltip">{name}</span>
    </div>
  );
}

export default function ProfessionalMemory5() {
  const vpRef = useRef<HTMLDivElement>(null), worldRef = useRef<HTMLDivElement>(null), pctRef = useRef<HTMLSpanElement>(null);
  const cur = useRef({ x: 0, y: 0, scale: 1 }), tgt = useRef({ x: 0, y: 0, scale: 1 });
  const modeRef = useRef<Mode>('1:1');
  const [mode, setModeState] = useState<Mode>('1:1');

  const setMode = useCallback((next: Mode) => {
    if (modeRef.current === next) return;
    modeRef.current = next;
    setModeState(next);
  }, []);

  const notes = useMemo(() => {
    const random = seededRandom(hashString(CATEGORIES.map((cat) => cat.id ?? cat.title).join('|')));
    const shuffled = [...CATEGORIES];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.map((cat, idx) => ({
      ...cat,
      key: cat.id ?? `${cat.title}-${idx}`,
      variant: VARIANTS[Math.floor(random() * VARIANTS.length)],
      tilt: Number(((random() * 2 - 1) * 3.6).toFixed(2)),
      dualPin: random() > 0.6, jx: Math.round((random() * 2 - 1) * 8), jy: Math.round((random() * 2 - 1) * 6)
    }));
  }, []);

  const totalSkills = useMemo(() => new Set(CATEGORIES.flatMap((c) => c.skills.map((s) => (typeof s === 'string' ? s : s.name)))).size, []);

  const center = useCallback((rawScale: number, nextMode: Mode, instant = false) => {
    const vp = vpRef.current, world = worldRef.current;
    if (!vp || !world) return;
    const scale = clamp(rawScale);
    const { width: vw, height: vh } = vp.getBoundingClientRect();
    const next = { x: (vw - (world.offsetWidth || 1740) * scale) / 2, y: (vh - (world.offsetHeight || 760) * scale) / 2, scale };
    tgt.current = next;
    if (instant) {
      cur.current = { ...next };
      world.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${scale})`;
      if (pctRef.current) pctRef.current.textContent = `${Math.round(scale * 100)}%`;
    }
    setMode(nextMode);
  }, [setMode]);

  const fitBoard = useCallback(() => {
    const vp = vpRef.current, world = worldRef.current;
    if (!vp || !world) return;
    const { width: vw, height: vh } = vp.getBoundingClientRect();
    center(Math.min((vw - 24) / (world.offsetWidth || 1740), (vh - 24) / (world.offsetHeight || 760), 1), 'fit');
  }, [center]);

  const zoomTo = useCallback((nextScale: number, ax?: number, ay?: number) => {
    const rect = vpRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ax ?? rect.width / 2, y = ay ?? rect.height / 2, prev = tgt.current, scale = clamp(nextScale);
    tgt.current = { scale, x: x - ((x - prev.x) / prev.scale) * scale, y: y - ((y - prev.y) / prev.scale) * scale };
    setMode('custom');
  }, [setMode]);

  useLayoutEffect(() => { center(1, '1:1', true); }, [center]);
  useEffect(() => {
    let raf = 0, lastPct = 100;
    const tick = () => {
      const c = cur.current, t = tgt.current, dx = t.x - c.x, dy = t.y - c.y, ds = t.scale - c.scale;
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05 || Math.abs(ds) > 0.0005) {
        c.x = Math.abs(dx) < 0.05 ? t.x : c.x + dx * 0.38; c.y = Math.abs(dy) < 0.05 ? t.y : c.y + dy * 0.38;
        c.scale = Math.abs(ds) < 0.0005 ? t.scale : c.scale + ds * 0.38;
        if (worldRef.current) worldRef.current.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) scale(${c.scale.toFixed(4)})`;
        const pct = Math.round(c.scale * 100);
        if (pct !== lastPct && pctRef.current) { lastPct = pct; pctRef.current.textContent = `${pct}%`; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const vp = vpRef.current;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!vp) return;
      const r = vp.getBoundingClientRect();
      zoomTo(tgt.current.scale * Math.exp(-e.deltaY * 0.0018), e.clientX - r.left, e.clientY - r.top);
    };
    vp?.addEventListener('wheel', onWheel, { passive: false });
    return () => { cancelAnimationFrame(raf); vp?.removeEventListener('wheel', onWheel); };
  }, [zoomTo]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const vp = vpRef.current;
    if (e.button !== 0 || !vp) return;
    const sx = e.clientX, sy = e.clientY, ox = tgt.current.x, oy = tgt.current.y;
    let dragged = false;
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!dragged && Math.hypot(dx, dy) > 4) { dragged = true; vp.classList.add('is-panning'); setMode('custom'); }
      if (dragged) { tgt.current.x = ox + dx; tgt.current.y = oy + dy; }
    };
    const onUp = () => { vp.classList.remove('is-panning'); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <section className="board-stage" style={{ '--professional-accent': personaData.personas.professional.accent } as CSSProperties}>
      <main className="board-frame">
        <header className="board-topbar">
          <span className="board-topbar__tag">SKILL TREE // {String(totalSkills).padStart(2, '0')} NODES INDEXED</span>
          <h1>SKILLS BULLETIN BOARD</h1>
          <span className="board-topbar__hint"><kbd>DRAG</kbd> PAN <kbd>SCROLL</kbd> ZOOM <kbd>HOVER</kbd> VIEW</span>
        </header>

        <div
          ref={vpRef}
          className="board-viewport"
          onPointerDown={onPointerDown}
          onDoubleClick={(e) => {
            const r = vpRef.current?.getBoundingClientRect();
            if (!r) return;
            if (modeRef.current === 'fit') zoomTo(1, e.clientX - r.left, e.clientY - r.top);
            else fitBoard();
          }}
        >
          <div ref={worldRef} className="board-world">
            {notes.map((cat) => (
              <article key={cat.key} className={`note note--${cat.variant}`} style={{ '--tilt': `${cat.tilt}deg`, '--jx': `${cat.jx}px`, '--jy': `${cat.jy}px` } as CSSProperties}>
                <span className={`pin ${cat.dualPin ? 'pin--left' : ''}`} aria-hidden="true" />
                {cat.dualPin && <span className="pin pin--right" aria-hidden="true" />}
                <h2 className="note__title">{cat.title}</h2>
                <div className="note__icons">{cat.skills.map((skill, i) => <SkillChip key={`${cat.key}-${i}`} entry={skill} />)}</div>
              </article>
            ))}
          </div>
        </div>

        <footer className="board-bottombar">
          <div className="board-hud" role="toolbar" aria-label="Board zoom controls">
            <button type="button" className="board-hud__btn" onClick={() => zoomTo(tgt.current.scale * 0.8)}>−</button>
            <span ref={pctRef} className="board-hud__readout">100%</span>
            <button type="button" className="board-hud__btn" onClick={() => zoomTo(tgt.current.scale * 1.25)}>+</button>
            <span className="board-hud__sep" aria-hidden="true" />
            <button type="button" onClick={fitBoard} className={`board-hud__btn board-hud__btn--text ${mode === 'fit' ? 'is-active' : ''}`}>FIT</button>
            <button type="button" onClick={() => center(1, '1:1')} className={`board-hud__btn board-hud__btn--text ${mode === '1:1' ? 'is-active' : ''}`}>1:1</button>
          </div>
          <div className="board-credits">
            <span>POWERED BY</span>
            {[['https://iconify.design', 'Iconify', 'simple-icons:iconify'], ['https://devicon.dev', 'Devicon', 'devicon:devicon'], ['https://simpleicons.org', 'Simple Icons', 'simple-icons:simpleicons']].map(([href, label, icon]) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="board-credits__link" aria-label={label}><Icon icon={icon} width={18} height={18} /></a>
            ))}
          </div>
        </footer>
      </main>
    </section>
  );
}