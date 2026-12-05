export type SkillEntry = string | { name: string; icon?: string };
export type ResolvedIcon = { kind: 'iconify' | 'url'; value: string };
export type ResolveOptions = { signal?: AbortSignal; timeoutMs?: number };

const ICONIFY = 'https://api.iconify.design/search';
const DASHBOARD = 'https://raw.githubusercontent.com/homarr-labs/dashboard-icons/main/svg';
const LOBEHUB = 'https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@1/icons';
const SIMPLE = 'https://cdn.simpleicons.org';
const SETS = 'logos,devicon,skill-icons,vscode-icons,material-icon-theme,simple-icons';
const VENDOR_RE = /^(google|microsoft|amazon|apache|gnu|aws|ibm)/;
const WEIGHTS: Record<string, number> = { devicon: 40, 'skill-icons': 36, logos: 30, 'material-icon-theme': 24, 'vscode-icons': 12 };
const ALIASES: Record<string, ResolvedIcon> = {
    c: { kind: 'iconify', value: 'devicon:c' }, r: { kind: 'iconify', value: 'devicon:r' },
    go: { kind: 'iconify', value: 'devicon:go' }, golang: { kind: 'iconify', value: 'devicon:go' },
    chatgpt: { kind: 'iconify', value: 'logos:openai-icon' }, claude: { kind: 'url', value: `${LOBEHUB}/claude-color.svg` },
    claudecode: { kind: 'url', value: `${LOBEHUB}/claudecode-color.svg` }, gemini: { kind: 'url', value: `${LOBEHUB}/gemini-color.svg` },
    copilot: { kind: 'url', value: `${LOBEHUB}/copilot-color.svg` }, githubcopilot: { kind: 'url', value: `${LOBEHUB}/githubcopilot.svg` },
};
const cache = new Map<string, Promise<ResolvedIcon | null>>();
export const clearIconCache = () => cache.clear();

export const normalizeKey = (s: string): string =>
    s.toLowerCase().replace(/\+/g, 'plus').replace(/#/g, 'sharp').replace(/\.js\b/g, 'js').replace(/[^a-z0-9]/g, '');

const toKebab = (s: string): string =>
    s.toLowerCase().replace(/\+/g, 'plus').replace(/#/g, 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const getSkillInitials = (s: string): string => {
    const words = s.replace(/[^a-zA-Z0-9\s./-]/g, '').split(/[\s./-]+/).filter(Boolean);
    return words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : (words[0] ?? '').slice(0, 2).toUpperCase() || '?';
};

function scoreIcon(id: string, target: string): number {
    if (id.includes('wordmark') || id.includes('-text')) return -100;
    const [prefix, slug = ''] = id.split(':');
    const bare = slug.replace(/-(icon|original|plain|color)$/, '').replace(/^file-type-/, '').replace(/-/g, '');
    const stripped = bare.replace(VENDOR_RE, '');
    const match = bare === target ? 100 : stripped && stripped === target ? 95 : -1;
    if (match < 0) return -1;
    if (prefix === 'simple-icons') return match - 50;
    const bonus = prefix === 'logos' && slug.endsWith('-icon') ? 46 : prefix === 'devicon' && slug.endsWith('-original') ? 44 : (WEIGHTS[prefix] ?? 0);
    return match + bonus;
}

async function req(url: string, init: RequestInit = {}, { signal, timeoutMs = 4000 }: ResolveOptions = {}): Promise<Response | null> {
    const ac = new AbortController();
    const onAbort = () => ac.abort();
    signal?.addEventListener('abort', onAbort, { once: true });
    const timer = setTimeout(onAbort, timeoutMs);
    try { return await fetch(url, { ...init, signal: ac.signal }); }
    catch { return null; }
    finally { clearTimeout(timer); signal?.removeEventListener('abort', onAbort); }
}

const probe = async (url: string, opts?: ResolveOptions): Promise<string | null> =>
    (await req(url, { method: 'HEAD' }, opts))?.ok ? url : null;

async function searchIconify(query: string, target: string, opts?: ResolveOptions): Promise<{ id: string; score: number } | null> {
    const res = await req(`${ICONIFY}?query=${encodeURIComponent(query)}&prefixes=${SETS}&limit=32`, {}, opts);
    if (!res?.ok) return null;
    const { icons = [] } = (await res.json()) as { icons?: string[] };
    let best: { id: string; score: number } | null = null;
    for (const id of icons) {
        const score = scoreIcon(id, target);
        if (score > 0 && (!best || score > best.score)) best = { id, score };
    }
    return best;
}

async function resolveFromNetwork(name: string, key: string, opts?: ResolveOptions): Promise<ResolvedIcon | null> {
    const clean = name.replace(/\+/g, 'plus').replace(/#/g, 'sharp').replace(/\.js\b/gi, '').replace(/^\./, '').trim();
    const queries = [...new Set([clean, key].filter(Boolean))];
    const [dash, lobe, ...hits] = await Promise.all([
        probe(`${DASHBOARD}/${toKebab(name)}.svg`, opts),
        probe(`${LOBEHUB}/${key}-color.svg`, opts),
        ...queries.map((q) => searchIconify(q, key, opts)),
    ]);
    const best = hits.filter((r): r is NonNullable<typeof r> => r !== null).sort((a, b) => b.score - a.score)[0];
    if (best && best.score >= 100) return { kind: 'iconify', value: best.id };
    if (dash) return { kind: 'url', value: dash };
    if (lobe) return { kind: 'url', value: lobe };
    if (!best) return null;
    return best.id.startsWith('simple-icons:')
        ? { kind: 'url', value: `${SIMPLE}/${best.id.slice(13)}` }
        : { kind: 'iconify', value: best.id };
}

export function resolveSkillIcon(entry: SkillEntry, opts?: ResolveOptions): Promise<ResolvedIcon | null> {
    const name = typeof entry === 'string' ? entry : entry.name;
    const explicit = typeof entry === 'object' ? entry.icon?.trim() : undefined;
    if (explicit) return Promise.resolve({ kind: /^https?:\/\/|^data:image\/|^blob:|^\.?\.?\//i.test(explicit) ? 'url' : 'iconify', value: explicit });
    const key = normalizeKey(name);
    if (!key) return Promise.resolve(null);
    if (ALIASES[key]) return Promise.resolve(ALIASES[key]);
    if (cache.has(key)) return cache.get(key)!;
    const pending = resolveFromNetwork(name, key, opts).then((r) => (opts?.signal?.aborted ? (cache.delete(key), null) : r));
    cache.set(key, pending);
    return pending;
}