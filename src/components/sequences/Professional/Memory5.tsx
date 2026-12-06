import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '@iconify/react';
import skillsData from '../../../data/skills.json';
import personaData from '../../../data/personas.json';
import { getSkillInitials, resolveSkillIcon, type ResolvedIcon, type SkillEntry } from '../../../services/skillicons';

type Mode = 'fit' | '1:1' | 'custom';
type Category = { id?: string; title: string; skills: SkillEntry[] };

const clamp = (s: number) => Math.max(0.5, Math.min(1.75, s));
const CATEGORIES = skillsData.categories as Category[];
const KBD_CLS = 'inline-grid h-4 place-items-center rounded-xs border border-white/25 bg-white/[0.06] px-1.25 text-[8px]';
const HUD_BTN_BASE = 'h-4.75 min-w-5.5 cursor-pointer rounded-xs border border-transparent bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] px-1.25 font-vault-mono font-bold text-[#f0f6fc] hover:border-(--accent) hover:bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] hover:text-(--accent) data-[active=true]:border-(--accent) data-[active=true]:bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] data-[active=true]:text-(--accent)';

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
    <div className="group/chip relative grid h-9 w-9 cursor-default place-items-center rounded-[5px] border border-[color-mix(in_srgb,var(--accent)_32%,rgba(255,255,255,0.14))] bg-white/10 text-black transition-[transform,border-color] duration-150 hover:z-12 hover:-translate-y-0.5 hover:scale-[1.12] hover:border-(--accent)">
      {icon?.kind === 'iconify' ? (
        <Icon icon={icon.value} width={22} height={22} />
      ) : icon?.kind === 'url' ? (
        <img className="h-5.5 w-5.5 object-contain" src={icon.value} alt={name} width={22} height={22} draggable={false} onError={() => setIcon(null)} />
      ) : (
        <span className="font-vault-mono text-[0.65rem] font-bold tracking-[0.04em] text-[#93c5fd]">{getSkillInitials(name)}</span>
      )}
      <span className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-[3px] border border-(--accent) bg-[#040c18] px-1.75 py-0.75 font-vault-mono text-[0.62rem] font-bold text-white group-hover/chip:block">
        {name}
      </span>
    </div>
  );
}

export default function ProfessionalMemory5() {
  const vpRef = useRef<HTMLDivElement>(null), worldRef = useRef<HTMLDivElement>(null), pctRef = useRef<HTMLSpanElement>(null);
  const cur = useRef({ x: 0, y: 0, scale: 1 }), tgt = useRef({ x: 0, y: 0, scale: 1 });
  const modeRef = useRef<Mode>('1:1');
  const rafRef = useRef(0);
  const [mode, setModeState] = useState<Mode>('1:1');

  const setMode = useCallback((next: Mode) => {
    if (modeRef.current === next) return;
    modeRef.current = next;
    setModeState(next);
  }, []);

  const scheduleTick = useCallback(() => {
    if (rafRef.current) return;
    const tick = () => {
      const c = cur.current, t = tgt.current, dx = t.x - c.x, dy = t.y - c.y, ds = t.scale - c.scale;
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05 || Math.abs(ds) > 0.0005) {
        c.x = Math.abs(dx) < 0.05 ? t.x : c.x + dx * 0.38;
        c.y = Math.abs(dy) < 0.05 ? t.y : c.y + dy * 0.38;
        c.scale = Math.abs(ds) < 0.0005 ? t.scale : c.scale + ds * 0.38;
        if (worldRef.current) {
          worldRef.current.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) scale(${c.scale.toFixed(4)})`;
        }
        const pct = Math.round(c.scale * 100);
        if (pctRef.current && pctRef.current.textContent !== `${pct}%`) pctRef.current.textContent = `${pct}%`;
        rafRef.current = requestAnimationFrame(tick);
      } else {
        c.x = t.x; c.y = t.y; c.scale = t.scale;
        if (worldRef.current) {
          worldRef.current.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) scale(${c.scale.toFixed(4)})`;
        }
        rafRef.current = 0;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const notes = useMemo(() => {
    const random = seededRandom(hashString(CATEGORIES.map((cat) => cat.id ?? cat.title).join('|')));
    const shuffled = [...CATEGORIES];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.map((cat, idx) => ({
      ...cat, key: cat.id ?? `${cat.title}-${idx}`, tilt: Number(((random() * 2 - 1) * 3.6).toFixed(2)),
      jx: Math.round((random() * 2 - 1) * 8), jy: Math.round((random() * 2 - 1) * 6),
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
    } else scheduleTick();

    setMode(nextMode);
  }, [scheduleTick, setMode]);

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
    scheduleTick();
  }, [scheduleTick, setMode]);

  useLayoutEffect(() => { center(1, '1:1', true); }, [center]);
  useEffect(() => {
    const vp = vpRef.current;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!vp) return;
      const r = vp.getBoundingClientRect();
      zoomTo(tgt.current.scale * Math.exp(-e.deltaY * 0.0018), e.clientX - r.left, e.clientY - r.top);
    };
    vp?.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      vp?.removeEventListener('wheel', onWheel);
    };
  }, [zoomTo]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const vp = vpRef.current;
    if (e.button !== 0 || !vp) return;
    const sx = e.clientX, sy = e.clientY, ox = tgt.current.x, oy = tgt.current.y;
    let dragged = false;
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!dragged && Math.hypot(dx, dy) > 4) { dragged = true; vp.classList.add('is-panning'); setMode('custom'); }
      if (dragged) { tgt.current.x = ox + dx; tgt.current.y = oy + dy; scheduleTick(); }
    };
    const onUp = () => {
      vp.classList.remove('is-panning');
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
  };

  return (
    <section className="grid h-full w-full place-items-center overflow-hidden px-[clamp(16px,3vw,40px)] pt-[clamp(14px,2vh,26px)] pb-[clamp(62px,9vh,92px)]"
      style={{ '--accent': personaData.personas.professional.accent } as CSSProperties}>
      <main className="relative isolate flex h-[clamp(560px,86vh,780px)] w-[min(1366px,100%)] flex-col rounded-[5px] border border-[color-mix(in_srgb,var(--accent)_28%,transparent)] bg-[linear-gradient(145deg,rgba(10,28,46,0.96),rgba(4,12,22,0.98))] p-2.25 shadow-[0_26px_60px_rgba(0,0,0,0.78),0_0_28px_color-mix(in_srgb,var(--accent)_8%,transparent)] select-none">
        <span className="pointer-events-none absolute -top-px -right-px z-6 h-5 w-5 border-t-2 border-r-2 border-(--accent)" />
        <span className="pointer-events-none absolute -bottom-px -left-px z-6 h-5 w-5 border-b-2 border-l-2 border-(--accent)" />

        <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-3 pt-1 pb-2 text-[#f0f6fc]">
          <span className="font-vault-mono text-[0.62rem] font-semibold tracking-[0.12em]">SKILL MATRIX // {String(totalSkills).padStart(2, '0')} NODES INDEXED</span>
          <h1 className="whitespace-nowrap text-center font-board-title text-[1.12rem] font-extrabold tracking-[0.14em] text-white">
            SKILLS BULLETIN BOARD
          </h1>
          <span className="inline-flex items-center gap-1.25 justify-self-end font-vault-mono text-[0.62rem] font-semibold tracking-[0.12em] text-[#c9dbee]/76">
            <kbd className={KBD_CLS}>DRAG</kbd> PAN <kbd className={KBD_CLS}>SCROLL</kbd> ZOOM <kbd className={KBD_CLS}>HOVER</kbd> VIEW
          </span>
        </header>

        <div className="group relative min-h-0 flex-1 touch-none cursor-grab overflow-hidden rounded-[3px] border border-[color-mix(in_srgb,var(--accent)_16%,transparent)] bg-[#050e19] bg-position-[0_0,0_0] bg-size-[26px_26px,100%_100%] bg-[radial-gradient(color-mix(in_srgb,var(--accent)_20%,transparent)_1px,transparent_1px),radial-gradient(ellipse_at_50%_45%,color-mix(in_srgb,var(--accent)_22%,transparent),rgba(4,11,20,0.96))] [&.is-panning]:cursor-grabbing"
          ref={vpRef} onPointerDown={onPointerDown} onDoubleClick={(e) => {
            const r = vpRef.current?.getBoundingClientRect();
            if (!r) return;
            if (modeRef.current === 'fit') zoomTo(1, e.clientX - r.left, e.clientY - r.top);
            else fitBoard();
          }}>
          <div ref={worldRef} className="absolute top-0 left-0 w-435 origin-top-left columns-7 gap-x-6 p-7 backface-hidden will-change-transform">
            {notes.map((cat) => (
              <article className="relative mb-6 inline-block w-fit break-inside-avoid rounded-xs border-2 border-[color-mix(in_srgb,var(--accent)_45%,transparent)] bg-[linear-gradient(155deg,rgba(12,44,62,0.95),rgba(7,24,38,0.97))] px-3.25 pt-5.25 pb-3.25 text-[#f0f9ff] shadow-[0_8px_16px_rgba(0,0,0,0.45)] transform-[translate(var(--jx,0px),var(--jy,0px))_rotate(var(--tilt,0deg))] transition-[transform,box-shadow] duration-200 contain-[layout_style_paint] hover:z-8 hover:transform-[translate(var(--jx,0px),calc(var(--jy,0px)-2px))_rotate(var(--tilt,0deg))] hover:shadow-[0_14px_28px_rgba(0,0,0,0.72),0_0_18px_color-mix(in_srgb,var(--accent)_32%,transparent)] group-[.is-panning]:pointer-events-none group-[.is-panning]:transition-none"
                key={cat.key} style={{ '--tilt': `${cat.tilt}deg`, '--jx': `${cat.jx}px`, '--jy': `${cat.jy}px` } as CSSProperties}>
                <span className="absolute top-1.25 left-1/2 h-3.25 w-3.25 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff_0%,color-mix(in_srgb,var(--accent)_72%,#fff)_40%,var(--accent)_80%)] shadow-[0_3px_6px_rgba(0,0,0,0.75)]"
                  aria-hidden="true" />
                <h2 className="mb-2.5 w-0 min-w-full font-vault-hud text-[0.95rem] leading-[1.15] font-bold uppercase tracking-[0.04em]">{cat.title}</h2>
                <div className="flex w-fit max-w-41.25 flex-wrap gap-1.75">
                  {cat.skills.map((skill, i) => <SkillChip key={`${cat.key}-${i}`} entry={skill} />)}
                </div>
              </article>
            ))}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-4 px-3 pt-2 pb-0.5">
          <div className="inline-flex items-center gap-1 rounded-[3px] border border-[color-mix(in_srgb,var(--accent)_24%,transparent)] bg-[color-mix(in_srgb,var(--accent)_5%,transparent)] px-1 py-0.5"
            role="toolbar">
            <button type="button" className={`${HUD_BTN_BASE} text-[0.72rem]`} onClick={() => zoomTo(tgt.current.scale * 0.8)}>−</button>
            <span ref={pctRef} className="min-w-9 text-center font-vault-mono text-[0.58rem] font-bold text-(--accent)">100%</span>
            <button type="button" className={`${HUD_BTN_BASE} text-[0.72rem]`} onClick={() => zoomTo(tgt.current.scale * 1.25)}>+</button>
            <span className="mx-0.5 h-3 w-px bg-[color-mix(in_srgb,var(--accent)_22%,transparent)]" aria-hidden="true" />
            <button type="button" data-active={mode === 'fit'} onClick={fitBoard} className={`${HUD_BTN_BASE} text-[0.56rem] tracking-[0.08em]`}>FIT</button>
            <button type="button" data-active={mode === '1:1'} onClick={() => center(1, '1:1')} className={`${HUD_BTN_BASE} text-[0.56rem] tracking-[0.08em]`}>1:1</button>
          </div>
          <div className="inline-flex items-center gap-1.75 font-vault-mono text-[0.75rem] font-semibold text-[#c9dbee]/76">
            <span>POWERED BY</span>
            {[
              ['https://iconify.design', 'Iconify', 'simple-icons:iconify'],
              ['https://devicon.dev', 'Devicon', 'devicon:devicon'],
              ['https://simpleicons.org', 'Simple Icons', 'simple-icons:simpleicons'],
            ].map(([href, label, icon]) => (
              <a className="grid h-7.5 w-7.5 place-items-center rounded-[3px] border border-[color-mix(in_srgb,var(--accent)_24%,transparent)] bg-[color-mix(in_srgb,var(--accent)_7%,transparent)] text-[#f0f6fc] hover:-translate-y-px hover:border-(--accent)"
                key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                <Icon icon={icon} width={18} height={18} /></a>
            ))}
          </div>
        </footer>
      </main>
    </section>
  );
}