import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import {
    fetchGitHubLanguageColors, fetchRepoLanguages, fetchRepositories, resolveLanguageColor,
    type GitHubRepository, type LanguageWeights
} from '../../../services/github';
import data from '../../../data/personas.json';
import githubLogo from '../../../assets/logos/github.svg';
import './styles/Memory4.css';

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
        <article className="vault-tile" style={{ '--i': Math.min(index, 5) } as CSSProperties}>
            <a
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
                className="vault-tile__card"
                style={{ '--accent': accent } as CSSProperties}
                onMouseMove={onMove}
            >
                <svg className="vault-tile__blueprint" viewBox="0 0 120 120" aria-hidden="true">
                    <g transform={`rotate(${repo.id % 360} 60 60)`} stroke={accent} fill="none" strokeWidth="1.05">
                        <polygon points="60,8 108,90 12,90" opacity="0.72" />
                        <polygon points="60,25 94,81 26,81" opacity="0.48" strokeDasharray="3 3" />
                        <circle cx="60" cy="62" r="36" opacity="0.36" />
                        <path d="M60 2V118M2 62H118" opacity="0.26" />
                    </g>
                </svg>

                <div className="vault-tile__top">
                    <span className="vault-recency">
                        {FEATURED.has(repo.name) ? 'FEATURED' : 'SOURCE'} // PUSHED {fmtAge(repo.pushed_at || repo.updated_at)}
                    </span>
                    {liveUrl && (
                        <button type="button" className="vault-live-btn" onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            window.open(liveUrl, '_blank', 'noopener,noreferrer');
                        }}> ● LIVE </button>
                    )}
                </div>

                <div className="vault-tile__content">
                    <h3 className="vault-name">{repo.name}</h3>
                    <p className="vault-desc">
                        {repo.description || `Repository archived on branch ${repo.default_branch} (${fmtBytes(repo.size)}).`}
                    </p>
                    {repo.topics?.length > 0 && (
                        <div className="vault-chips">
                            {repo.topics.slice(0, 4).map((t) => (<span key={t} className="vault-chip">#{t}</span>))}
                        </div>
                    )}
                </div>

                <div className="vault-specs">
                    <div className="vault-spec"><span>BRANCH</span><strong>{repo.default_branch}</strong></div>
                    <div className="vault-spec"><span>SIZE</span><strong>{fmtBytes(repo.size)}</strong></div>
                    <div className="vault-spec">
                        <span>{repo.stargazers_count > 0 ? 'STARS' : 'ORIGIN'}</span>
                        <strong>{repo.stargazers_count > 0 ? `★ ${repo.stargazers_count}` : `EST. ${new Date(repo.created_at).getFullYear()}`}</strong>
                    </div>
                </div>

                <div className="vault-lang-block">
                    <div className="vault-lang-legend">
                        {segments.map((s) => (
                            <span key={s.name} className="vault-lang-item">
                                <i style={{ background: s.color }} />
                                <b>{s.name}</b>
                                {segments.length > 1 && <em>{s.pct}%</em>}
                            </span>
                        ))}
                    </div>
                    <div className="vault-lang-bar" aria-label="Language breakdown">
                        {segments.map((s) => (<span key={s.name} style={{ width: `${s.pct}%`, background: s.color }} />))}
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
            cancelAnimationFrame(pan.current.raf);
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
        <section className="vault-stage" style={{ '--professional-accent': data.personas.professional.accent } as CSSProperties} aria-label="Project Repositories">
            <main className="vault-panel">
                <header className="vault-header">
                    <div className="vault-header__left">
                        <span>OPERATOR</span>
                        <strong>{USER}</strong>
                    </div>
                    <h1 className="vault-title">Project Legacy</h1>
                    <div className="vault-header__right" aria-hidden="true">
                        <div className="vault-telemetry__cell">
                            <span>REPOSITORIES</span>
                            <strong>{vault.status === 'ready' ? `${String(vault.repos.length).padStart(2, '0')} INDEXED` : 'SYNCING'}</strong>
                        </div>
                        <div className="vault-telemetry__cell"><span>ACCESS</span><strong>PUBLIC</strong></div>
                        <div className="vault-signal-bars"><span /><span /><span /><span /><span /></div>
                    </div>
                </header>

                <div
                    className="vault-viewport"
                    ref={viewportRef}
                    onWheel={(e) => {
                        const el = viewportRef.current;
                        const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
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
                            e.preventDefault();
                            e.stopPropagation();
                            pan.current.moved = false;
                        }
                    }}
                >
                    {vault.status !== 'ready' ? (
                        <div className={`vault-status ${vault.status === 'error' ? 'error' : ''}`}>
                            {vault.status === 'loading' ? 'DECRYPTING PROJECTS...' : 'UPLINK OFFLINE.'}
                        </div>
                    ) : vault.repos.length === 0 ? (<div className="vault-status">NO REPOSITORIES INDEXED.</div>) : (
                        <div className="vault-grid">
                            {vault.repos.map((repo, idx) => (
                                <VaultTile key={repo.id} repo={repo} index={idx} weights={langs[repo.full_name]} palette={vault.palette} />
                            ))}
                        </div>
                    )}
                </div>

                <footer className="vault-footer">
                    <span>SYSTEM STATUS: ONLINE</span>
                    <span className="vault-footer__powered">
                        <span>POWERED BY</span>
                        <a href={`https://github.com/${USER}`} target="_blank" rel="noopener noreferrer" className="vault-footer__github-link" aria-label={`Open ${USER}'s GitHub profile`}>
                            <img src={githubLogo} alt="GitHub" style={{ width: '30px', height: '30px' }} />
                        </a>
                    </span>
                </footer>
            </main>
        </section>
    );
}