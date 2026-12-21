import { NextResponse } from 'next/server'

export interface GitHubRepoItem {
  name: string
  description: string
  language: string
  stars: number
  forks: number
  url: string
  updatedAt: string
}

export interface GitHubStatsResponse {
  username: string
  profileUrl: string
  publicRepos: number
  followers: number
  totalStars: number
  topLanguages: { name: string; pct: number }[]
  repos: GitHubRepoItem[]
  heatmap: number[][] // 16 weeks x 7 days (intensity 0-4)
  live: boolean
}

const USERNAME = 'cache-me'
const CACHE_TTL_MS = 30 * 60 * 1000

let cached: { data: GitHubStatsResponse; at: number } | null = null

function buildHeatmap(eventDates: string[]): number[][] {
  const counts = new Map<string, number>()
  for (const iso of eventDates) {
    const day = iso.slice(0, 10)
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }

  const weeks = 16
  const today = new Date()
  const grid: number[][] = []

  for (let w = weeks - 1; w >= 0; w--) {
    const col: number[] = []
    for (let d = 6; d >= 0; d--) {
      const date = new Date(today)
      date.setDate(today.getDate() - (w * 7 + d))
      const key = date.toISOString().slice(0, 10)
      const real = counts.get(key) ?? 0
      if (real > 0) {
        col.push(Math.min(4, real))
      } else {
        // Only real public events are shown (GitHub's public events API covers ~90 days);
        // days outside that window stay empty instead of showing a generated pattern.
        col.push(0)
      }
    }
    grid.push(col)
  }
  return grid
}

function fallbackData(): GitHubStatsResponse {
  return {
    username: USERNAME,
    profileUrl: `https://github.com/${USERNAME}`,
    publicRepos: 63,
    followers: 21,
    totalStars: 0,
    topLanguages: [
      { name: 'TypeScript', pct: 52 },
      { name: 'JavaScript', pct: 43 },
      { name: 'CSS', pct: 5 },
    ],
    repos: [
      {
        name: 'rakesh-dev',
        description: 'Active TypeScript project on GitHub.',
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        url: `https://github.com/${USERNAME}/rakesh-dev`,
        updatedAt: new Date().toISOString(),
      },
      {
        name: 'examsprep-ai',
        description: 'Active TypeScript project on GitHub.',
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        url: `https://github.com/${USERNAME}/examsprep-ai`,
        updatedAt: new Date().toISOString(),
      },
      {
        name: 'ai-agent',
        description: 'Active TypeScript project on GitHub.',
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        url: `https://github.com/${USERNAME}/ai-agent`,
        updatedAt: new Date().toISOString(),
      },
      {
        name: 'drive-portfolio',
        description: 'Active TypeScript project on GitHub.',
        language: 'TypeScript',
        stars: 0,
        forks: 0,
        url: `https://github.com/${USERNAME}/drive-portfolio`,
        updatedAt: new Date().toISOString(),
      },
    ],
    heatmap: buildHeatmap([]),
    live: false,
  }
}

export async function GET() {
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return NextResponse.json(cached.data)
  }

  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'rakesh-swain-portfolio',
    }
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    }

    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}`, { headers }),
      fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=12`, { headers }),
      fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=100`, { headers }),
    ])

    if (!userRes.ok || !reposRes.ok) {
      return NextResponse.json(fallbackData())
    }

    const user = (await userRes.json()) as { public_repos?: number; followers?: number; html_url?: string }
    const rawRepos = (await reposRes.json()) as {
      name: string
      description: string | null
      language: string | null
      stargazers_count: number
      forks_count: number
      html_url: string
      updated_at: string
      fork: boolean
    }[]
    const rawEvents = eventsRes.ok ? ((await eventsRes.json()) as { created_at?: string }[]) : []

    const nonForks = rawRepos.filter((r) => !r.fork)
    const sourceRepos = nonForks.length > 0 ? nonForks : rawRepos
    const totalStars = rawRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0)

    const langCounts = new Map<string, number>()
    for (const r of sourceRepos) {
      if (r.language) langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1)
    }
    const totalLangs = Array.from(langCounts.values()).reduce((a, b) => a + b, 0) || 1
    const topLanguages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({ name, pct: Math.round((count / totalLangs) * 100) }))

    const repos: GitHubRepoItem[] = sourceRepos
      .sort((a, b) => b.stargazers_count - a.stargazers_count || b.updated_at.localeCompare(a.updated_at))
      .slice(0, 4)
      .map((r) => ({
        name: r.name,
        description: r.description || 'Active repository built with clean architecture and production standards.',
        language: r.language || 'TypeScript',
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        url: r.html_url,
        updatedAt: r.updated_at,
      }))

    const data: GitHubStatsResponse = {
      username: USERNAME,
      profileUrl: user.html_url || `https://github.com/${USERNAME}`,
      publicRepos: user.public_repos ?? repos.length,
      followers: user.followers ?? 0,
      totalStars,
      topLanguages: topLanguages.length > 0 ? topLanguages : fallbackData().topLanguages,
      repos: repos.length > 0 ? repos : fallbackData().repos,
      heatmap: buildHeatmap(rawEvents.map((e) => e.created_at || '').filter(Boolean)),
      live: true,
    }

    cached = { data, at: Date.now() }
    return NextResponse.json(data)
  } catch {
    return NextResponse.json(fallbackData())
  }
}
