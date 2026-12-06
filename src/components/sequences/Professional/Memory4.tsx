import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import {
  fetchGitHubLanguageColors, fetchRepoLanguages, fetchRepositories, resolveLanguageColor,
  type GitHubRepository, type LanguageWeights
} from '../../../services/github';
import data from '../../../data/personas.json';
import githubLogo from '../../../assets/logos/github.svg';

const USER = 'HeX-ecutioner';
const FEATURED = new Set(['metriguard', 'ieee-bppimt-website', 'dsa-space', 'cine-expert']);

const fmtBytes = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, kb)} KB`);

const fmtAge = (iso: string) => {
  const d = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
  return d === 0 ? 'TODAY' : d < 30 ? `${d}D AGO` : d < 365 ? `${Math.floor(d / 30)}MO AGO` : `${Math.floor(d / 365)}Y AGO`;
};

const getSegments = (repo: GitHubRepository, weights: LanguageWeights | undefined, palette: Record<string, string>) => {
  const entries = Object.entries(weights ?? {}).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (total > 0) {
    return entries.slice(0, 4).map(([name, bytes]) => ({
      name,
      pct: Math.max(1, Math.round((bytes / total) * 1000) / 10),
      color: resolveLanguageColor(name, palette),
    }));
  }
  const fallback = repo.language || 'Markdown';
  return [{ name: fallback, pct: 100, color: resolveLanguageColor(fallback, palette) }];
};

const SIGNAL_HEIGHTS = [
  { h: 'h-1.5', delay: '0s', glow: '' },
  { h: 'h-2.5', delay: '0.18s', glow: '' },
  { h: 'h-3.5', delay: '0.36s', glow: '' },
  { h: 'h-4.5', delay: '0.54s', glow: '' },
  { h: 'h-5.5', delay: '0.72s', glow: 'shadow-[0_0_8px_color-mix(in_srgb,var(--professional-accent,#3b82f6)_55%,transparent)]' },
] as const;

function VaultTile({ repo, index, weights, palette }: {
  repo: GitHubRepository;
  index: number;
  weights?: LanguageWeights;
  palette: Record<string, string>;
}) {
  const segments = getSegments(repo, weights, palette);
  const accent = segments[0].color;
  const liveUrl = repo.homepage && (/^https?:\/\//i.test(repo.homepage) ? repo.homepage : `https://${repo.homepage}`);
  const onMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <article className="animate-vault-tile motion-reduce:animate-none" style={{ '--i': Math.min(index, 5) } as CSSProperties}>
      <a className="group/card relative flex h-full w-full flex-col justify-between gap-2 overflow-hidden rounded-[3px] border border-[color-mix(in_srgb,var(--accent)_34%,rgba(255,255,255,0.08))] border-l-[3.5px] border-l-(--accent) bg-[radial-gradient(280px_circle_at_var(--mx)_var(--my),color-mix(in_srgb,var(--accent)_24%,transparent),transparent_72%),linear-gradient(145deg,color-mix(in_srgb,var(--accent)_21%,#09121e),color-mix(in_srgb,var(--accent)_9%,#050b14))] px-4.5 py-3.75 text-inherit no-underline shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--accent)_78%,#fff)] hover:shadow-[0_10px_26px_rgba(0,0,0,0.55),0_0_22px_color-mix(in_srgb,var(--accent)_30%,transparent),inset_0_0_24px_color-mix(in_srgb,var(--accent)_14%,transparent)] focus:outline-none active:scale-[0.988] group-[.is-dragging]:pointer-events-none"
        href={repo.html_url} target="_blank" rel="noopener noreferrer" draggable={false}
        style={{ '--accent': accent, '--mx': '50%', '--my': '50%' } as CSSProperties} onMouseMove={onMove}>
        <svg className="pointer-events-none absolute top-1/2 -right-2 h-53.75 w-53.75 -translate-y-1/2 opacity-68 transition-[transform,opacity] duration-350 group-hover/card:-translate-y-1/2 group-hover/card:scale-[1.06] group-hover/card:rotate-6 group-hover/card:opacity-88"
          viewBox="0 0 120 120" aria-hidden="true">
          <g transform={`rotate(${repo.id % 360} 60 60)`} stroke={accent} fill="none" strokeWidth="1.05">
            <polygon points="60,8 108,90 12,90" opacity="0.72" />
            <polygon points="60,25 94,81 26,81" opacity="0.48" strokeDasharray="3 3" />
            <circle cx="60" cy="62" r="36" opacity="0.36" />
            <path d="M60 2V118M2 62H118" opacity="0.26" />
          </g>
        </svg>

        <div className="relative z-1 flex items-center justify-between gap-2">
          <span className="font-vault-mono text-[0.65rem] font-semibold tracking-[0.08em] text-[color-mix(in_srgb,var(--accent)_62%,#e2f1ff)]">
            {FEATURED.has(repo.name) ? 'FEATURED' : 'SOURCE'} // PUSHED {fmtAge(repo.pushed_at || repo.updated_at)}
          </span>
          {liveUrl && (
            <button className="cursor-pointer rounded-xs border border-[#4ade80]/45 bg-[#22c55e]/14 px-1.75 py-0.5 font-vault-mono text-[0.63rem] font-bold text-[#4ade80] transition-[background,color] duration-180 hover:bg-[#22c55e]/30 hover:text-white"
              type="button" onClick={(e) => {
                e.preventDefault(); e.stopPropagation(); window.open(liveUrl, '_blank', 'noopener,noreferrer');
              }}
            >● LIVE</button>
          )}
        </div>

        <div className="relative z-1 flex min-h-0 flex-1 flex-col justify-center">
          <h3 className="truncate font-vault-title text-[1.18rem] leading-[1.18] font-extrabold uppercase tracking-[0.04em] text-white">{repo.name}</h3>
          <p className="mt-1.25 line-clamp-2 text-[0.9rem] leading-[1.35] font-medium text-[#c9dbee]/74">{repo.description || `Repository archived on branch ${repo.default_branch} (${fmtBytes(repo.size)}).`}</p>
          {repo.topics?.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.25">
              {repo.topics.slice(0, 4).map((t) => (
                <span className="rounded-xs border border-[color-mix(in_srgb,var(--accent)_34%,transparent)] bg-[color-mix(in_srgb,var(--accent)_14%,rgba(6,14,26,0.7))] px-1.5 py-0.5 font-vault-mono text-[0.62rem] font-semibold text-[color-mix(in_srgb,var(--accent)_55%,#f0f6fc)]" key={t}>#{t}</span>
              ))}
            </div>
          )}
        </div>

        <div className="relative z-1 grid grid-cols-3 gap-2.5 rounded-xs border border-[color-mix(in_srgb,var(--accent)_22%,rgba(255,255,255,0.06))] bg-[#030811]/56 px-3 py-1.75 font-vault-mono">
          <div className="flex flex-col">
            <span className="text-[0.55rem] tracking-[0.12em] text-[#c9dbee]/74">BRANCH</span>
            <strong className=".5 truncate text-[0.74rem] font-bold uppercase text-white">{repo.default_branch}</strong>
          </div>
          <div className="flex flex-col">
            <span className="text-[0.55rem] tracking-[0.12em] text-[#c9dbee]/74">SIZE</span>
            <strong className=".5 truncate text-[0.74rem] font-bold uppercase text-white">{fmtBytes(repo.size)}</strong>
          </div>
          <div className="flex flex-col">
            <span className="text-[0.55rem] tracking-[0.12em] text-[#c9dbee]/74">{repo.stargazers_count > 0 ? 'STARS' : 'ORIGIN'}</span>
            <strong className=".5 truncate text-[0.74rem] font-bold uppercase text-white">
              {repo.stargazers_count > 0 ? `★ ${repo.stargazers_count}` : `EST. ${new Date(repo.created_at).getFullYear()}`}
            </strong>
          </div>
        </div>

        <div className="relative z-1 flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 font-vault-mono text-[0.62rem]">
            {segments.map((s) => (
              <span key={s.name} className="flex items-center gap-1">
                <i className="h-1.75 w-1.75 rounded-full" style={{ background: s.color }} />
                <b className="font-semibold">{s.name}</b>
                {segments.length > 1 && <em className="not-italic text-[#c9dbee]/74">{s.pct}%</em>}
              </span>
            ))}
          </div>
          <div className="flex h-1.25 w-full gap-0.5 overflow-hidden rounded-xs bg-white/8" aria-label="Language breakdown">
            {segments.map((s) => (
              <span key={s.name} className="h-full min-w-1 transition-[width] duration-350" style={{ width: `${s.pct}%`, background: s.color }} />
            ))}
          </div>
        </div>
      </a>
    </article>
  );
}

export default function ProfessionalMemory4() {
  const [vault, setVault] = useState<{
    status: 'loading' | 'ready' | 'error';
    repos: GitHubRepository[];
    palette: Record<string, string>;
  }>({ status: 'loading', repos: [], palette: {} });
  const [langs, setLangs] = useState<Record<string, LanguageWeights>>({});

  const viewportRef = useRef<HTMLDivElement>(null),
    pan = useRef({ target: 0, raf: 0, down: false, x: 0, left: 0, moved: false });

  useEffect(() => {
    const ac = new AbortController();
    const panState = pan.current;
    Promise.all([fetchRepositories(USER, ac.signal), fetchGitHubLanguageColors(ac.signal)])
      .then(([all, palette]) => {
        const repos = [...all].sort((a, b) =>
          Number(FEATURED.has(b.name)) - Number(FEATURED.has(a.name)) ||
          new Date(b.pushed_at || b.updated_at).getTime() - new Date(a.pushed_at || a.updated_at).getTime());
        setVault({ status: 'ready', repos, palette });
        if (repos.length) fetchRepoLanguages(repos, ac.signal).then(setLangs).catch(() => { });
      }).catch(() => !ac.signal.aborted && setVault((v) => ({ ...v, status: 'error' })));

    return () => {
      ac.abort();
      cancelAnimationFrame(panState.raf);
    };
  }, []);

  const glide = () => {
    if (pan.current.raf) return;
    const step = () => {
      const el = viewportRef.current;
      if (!el) return void (pan.current.raf = 0);
      pan.current.target = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, pan.current.target));
      const diff = pan.current.target - el.scrollLeft;
      if (Math.abs(diff) < 0.35) {
        el.scrollLeft = pan.current.target;
        pan.current.raf = 0;
        return;
      }
      el.scrollLeft += diff * 0.16;
      pan.current.raf = requestAnimationFrame(step);
    };
    pan.current.raf = requestAnimationFrame(step);
  };

  const stopDrag = () => {
    pan.current.down = false;
    viewportRef.current?.classList.remove('is-dragging');
  };

  return (
    <section className=" grid h-full w-full place-items-center px-[clamp(16px,3vw,40px)] pt-[clamp(14px,2vh,28px)] pb-[clamp(58px,8.5vh,88px)]"
      style={{ '--professional-accent': data.personas.professional.accent } as CSSProperties}>
      <main className="relative isolate flex h-[clamp(520px,72vh,660px)] w-[min(1340px,100%)] flex-col overflow-hidden rounded border border-[color-mix(in_srgb,var(--professional-accent,#3b82f6)_22%,transparent)] bg-[radial-gradient(ellipse_at_85%_5%,color-mix(in_srgb,var(--professional-accent,#3b82f6)_8%,transparent),transparent_45%),linear-gradient(145deg,rgba(8,16,28,0.96),rgba(4,9,17,0.98))] font-vault-hud text-[#f0f6fc] shadow-[0_24px_60px_rgba(0,0,0,0.72),inset_0_0_50px_color-mix(in_srgb,var(--professional-accent,#3b82f6)_4%,transparent)] select-none animate-vault-enter motion-reduce:animate-none">
        <span className="pointer-events-none absolute top-0 right-0 z-3 h-4.5 w-4.5 border-t-2 border-r-2 border-(--professional-accent,#3b82f6)" />
        <span className="pointer-events-none absolute bottom-0 left-0 z-3 h-4.5 w-4.5 border-b-2 border-l-2 border-(--professional-accent,#3b82f6)" />

        <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-[color-mix(in_srgb,var(--professional-accent,#3b82f6)_22%,transparent)] bg-[#040a14]/85 px-6 py-3.75 max-[820px]:grid-cols-[1fr_auto]">
          <div className="flex flex-col items-start gap-0.5 font-vault-mono">
            <span className="text-[0.6rem] tracking-[0.14em] text-[#c9dbee]/74">OPERATOR</span>
            <strong className="text-[0.8rem] font-bold tracking-wider text-white">{USER}</strong>
          </div>
          <h1 className=" truncate font-vault-title text-[1.45rem] leading-none font-extrabold uppercase tracking-[0.14em] text-white max-[820px]:text-[1.08rem]">Project Legacy</h1>
          <div className="flex items-center justify-end gap-4.5 max-[820px]:hidden" aria-hidden="true">
            <div className="flex flex-col items-end gap-0.5 border-r border-[color-mix(in_srgb,var(--professional-accent,#3b82f6)_16%,transparent)] pr-4.5 font-vault-mono">
              <span className="text-[0.6rem] tracking-[0.14em] text-[#c9dbee]/74">REPOSITORIES</span>
              <strong className="text-[0.8rem] font-bold tracking-wider text-white">
                {vault.status === 'ready' ? `${String(vault.repos.length).padStart(2, '0')} INDEXED` : 'SYNCING'}
              </strong>
            </div>
            <div className="flex flex-col items-end gap-0.5 font-vault-mono">
              <span className="text-[0.6rem] tracking-[0.14em] text-[#c9dbee]/74">ACCESS</span>
              <strong className="text-[0.8rem] font-bold tracking-wider text-white">PUBLIC</strong>
            </div>
            <div className="flex h-5.5 items-end gap-0.875 pl-0.5">
              {SIGNAL_HEIGHTS.map((bar, idx) => (
                <span className={`w-0.875 origin-bottom rounded-[1px] bg-(--professional-accent,#3b82f6) animate-vault-pulse motion-reduce:animate-none ${bar.h} ${bar.glow}`}
                  key={idx} style={{ animationDelay: bar.delay }} />
              ))}
            </div>
          </div>
        </header>

        <div className="group no-scrollbar flex-1 cursor-grab overflow-x-auto overflow-y-hidden bg-size-[28px_28px] bg-[linear-gradient(color-mix(in_srgb,var(--professional-accent,#3b82f6)_2.5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--professional-accent,#3b82f6)_2.5%,transparent)_1px,transparent_1px)] px-5.5 py-4.5 [&.is-dragging]:cursor-grabbing"
          ref={viewportRef} onWheel={(e) => {
            const el = viewportRef.current, d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
            if (!el || !d) return;
            if (!pan.current.raf) pan.current.target = el.scrollLeft;
            pan.current.target += d * 1.15;
            glide();
          }}
          onMouseDown={(e) => {
            const el = viewportRef.current;
            if (!el) return;
            Object.assign(pan.current, { down: true, moved: false, x: e.pageX, left: el.scrollLeft, target: el.scrollLeft });
          }}
          onMouseMove={(e) => {
            if (!pan.current.down || !viewportRef.current) return;
            const dx = e.pageX - pan.current.x;
            if (!pan.current.moved && Math.abs(dx) > 4) {
              pan.current.moved = true;
              viewportRef.current.classList.add('is-dragging');
            }
            if (pan.current.moved) {
              pan.current.target = pan.current.left - dx * 1.35;
              glide();
            }
          }}
          onMouseUp={stopDrag}
          onMouseLeave={stopDrag}
          onClickCapture={(e) => {
            if (pan.current.moved) {
              e.preventDefault(); e.stopPropagation();
              pan.current.moved = false;
            }
          }}
        >
          {vault.status !== 'ready' ? (
            <div className={`grid h-full place-items-center font-vault-mono text-[0.85rem] tracking-widest ${vault.status === 'error' ? 'text-[#f87171]' : 'text-(--professional-accent,#3b82f6)'}`}>
              {vault.status === 'loading' ? 'DECRYPTING PROJECTS...' : 'UPLINK OFFLINE.'}
            </div>
          ) : vault.repos.length === 0 ? (
            <div className="grid h-full place-items-center font-vault-mono text-[0.85rem] tracking-widest text-(--professional-accent,#3b82f6)">
              NO REPOSITORIES INDEXED.
            </div>
          ) : (
            <div className="grid h-full auto-cols-110 grid-flow-col grid-rows-2 gap-3.5">
              {vault.repos.map((repo, idx) => (
                <VaultTile key={repo.id} repo={repo} index={idx} weights={langs[repo.full_name]} palette={vault.palette} />
              ))}
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between border-t border-[color-mix(in_srgb,var(--professional-accent,#3b82f6)_22%,transparent)] bg-[#040a14]/85 px-6 py-2.25 font-vault-mono text-[0.75rem] text-[#c9dbee]/74">
          <span>SYSTEM STATUS: ONLINE</span>
          <span className="flex items-center gap-2">
            <span>POWERED BY</span>
            <a className="inline-flex rounded-full transition-[transform,filter] duration-200 hover:scale-110 hover:drop-shadow-[0_0_6px_color-mix(in_srgb,var(--professional-accent,#3b82f6)_60%,transparent)]"
              href={`https://github.com/${USER}`} target="_blank" rel="noopener noreferrer">
              <img src={githubLogo} alt="GitHub" className="h-7.5 w-7.5" />
            </a>
          </span>
        </footer>
      </main>
    </section>
  );
}