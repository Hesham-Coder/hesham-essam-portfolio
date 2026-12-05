// Build-time GitHub fetch with graceful degradation. Static export
// means this runs once, at `next build` — if the API is down or the
// rate limit hits, the section still renders and says so honestly.

export interface GithubStats {
  repos: number;
  followers: number;
  since: string;
  ok: boolean;
}

const FALLBACK: GithubStats = { repos: 0, followers: 0, since: "", ok: false };

export async function fetchGithubStats(): Promise<GithubStats> {
  try {
    const res = await fetch("https://api.github.com/users/Hesham-Coder", {
      headers: { Accept: "application/vnd.github+json" },
      // Export builds should not hang on a slow API.
      signal: AbortSignal.timeout(8000),
      next: { revalidate: false },
    } as RequestInit);
    if (!res.ok) return FALLBACK;
    const d = (await res.json()) as {
      public_repos: number;
      followers: number;
      created_at: string;
    };
    return {
      repos: d.public_repos,
      followers: d.followers,
      since: d.created_at.slice(0, 4),
      ok: true,
    };
  } catch {
    return FALLBACK;
  }
}
