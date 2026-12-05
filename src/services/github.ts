export type GitHubRepository = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  languages_url: string;
  topics: string[];
  stargazers_count: number;
  pushed_at: string;
  size: number;
  created_at: string;
  updated_at: string;
  fork: boolean;
  default_branch: string;
};

export type LanguageWeights = Record<string, number>;

const HEADERS = { Accept: 'application/vnd.github+json' };

async function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  try {
    const hit = sessionStorage.getItem(key);
    if (hit) return JSON.parse(hit) as T;
  } catch { } // Session storage may be unavailable in private browsing contexts.

  const data = await loader();
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
  } catch { } // Session storage may be unavailable in private browsing contexts.
  return data;
}

export const resolveLanguageColor = (lang: string | null | undefined, palette: Record<string, string>) =>
  (lang && palette[lang.toLowerCase()]) || '#00f0ff';

export const fetchGitHubLanguageColors = (signal?: AbortSignal) =>
  cached<Record<string, string>>('animus:gh:colors:v1', async () => {
    const res = await fetch('https://raw.githubusercontent.com/ozh/github-colors/master/colors.json', { signal });
    if (!res.ok) return {};
    const raw = (await res.json()) as Record<string, { color?: string | null }>;
    return Object.fromEntries(Object.entries(raw).flatMap(([k, v]) => (v?.color ? [[k.toLowerCase(), v.color]] : [])));
  }).catch(() => ({}));

export const fetchRepositories = (username: string, signal?: AbortSignal) =>
  cached<GitHubRepository[]>(`animus:gh:repos:v2:${username.toLowerCase()}`, async () => {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`,
      { signal, headers: HEADERS });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const repos = (await res.json()) as GitHubRepository[];
    return repos.filter((r) => !r.fork);
  });

export async function fetchRepoLanguages(
  repos: GitHubRepository[],
  signal?: AbortSignal,
): Promise<Record<string, LanguageWeights>> {
  const key = 'animus:gh:langs:v1';
  let map: Record<string, LanguageWeights> = {};
  try {
    map = JSON.parse(sessionStorage.getItem(key) || '{}');
  } catch { } // Session storage may be unavailable in private browsing contexts.

  const missing = repos.filter((r) => !map[r.full_name]);
  if (!missing.length) return map;

  const settled = await Promise.allSettled(
    missing.map(async (r) => {
      const res = await fetch(r.languages_url, { signal, headers: HEADERS });
      if (!res.ok) throw new Error();
      return [r.full_name, (await res.json()) as LanguageWeights] as const;
    }),
  );

  for (const item of settled)
    if (item.status === 'fulfilled' && Object.keys(item.value[1]).length) map[item.value[0]] = item.value[1];
  try {
    sessionStorage.setItem(key, JSON.stringify(map));
  } catch { } // Session storage may be unavailable in private browsing contexts.
  return map;
}