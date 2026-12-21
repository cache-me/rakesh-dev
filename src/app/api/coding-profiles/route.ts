import { NextResponse } from 'next/server'

export interface HackerRankBadge {
  name: string
  stars: number
  solved: number
  totalChallenges: number
  points: number
}

export interface CodingProfilesResponse {
  leetcode: { username: string; solved: number; easy: number; medium: number; hard: number; ranking: number | null; contestRating: number | null } | null
  codeforces: { handle: string; rating: number | null; maxRating: number | null; rank: string | null; contributions: number | null } | null
  hackerrank: {
    username: string
    name: string
    school: string | null
    country: string | null
    headline: string | null
    joinedYear: number | null
    profileUrl: string
    badges: HackerRankBadge[]
    earnedBadges: number
    topBadge: HackerRankBadge | null
  } | null
  live: boolean
}

const CACHE_TTL_MS = 30 * 60 * 1000
let cached: { data: CodingProfilesResponse; at: number } | null = null

// No invented stats: when a platform cannot be reached (or no handle is set) it stays null
// and the section simply does not render that card.
function emptyData(): CodingProfilesResponse {
  return { leetcode: null, codeforces: null, hackerrank: null, live: false }
}

async function fetchLeetCode(username: string) {
  const query = `query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      submitStatsGlobal { acSubmissionNum { difficulty count } }
    }
    userContestRanking(username: $username) { rating rank }
  }`
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      referer: 'https://leetcode.com/',
      'user-agent': 'Mozilla/5.0 (rakesh-swain-portfolio)',
    },
    body: JSON.stringify({ query, variables: { username } }),
    signal: AbortSignal.timeout(9000),
  })
  if (!res.ok) return null
  const data = (await res.json()) as {
    data?: {
      matchedUser?: { username?: string; submitStatsGlobal?: { acSubmissionNum?: { difficulty: string; count: number }[] } }
      userContestRanking?: { rating?: number; rank?: number }
    }
  }
  const stats = data.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum ?? []
  const byDiff = (d: string) => stats.find((s) => s.difficulty === d)?.count ?? 0
  const solved = stats.find((s) => s.difficulty === 'All')?.count ?? byDiff('Easy') + byDiff('Medium') + byDiff('Hard')
  return {
    username: data.data?.matchedUser?.username ?? username,
    solved,
    easy: byDiff('Easy'),
    medium: byDiff('Medium'),
    hard: byDiff('Hard'),
    ranking: data.data?.userContestRanking?.rank ?? null,
    contestRating: data.data?.userContestRanking?.rating ? Math.round(data.data.userContestRanking.rating) : null,
  }
}

async function fetchCodeforces(handle: string) {
  const res = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`, {
    signal: AbortSignal.timeout(9000),
  })
  if (!res.ok) return null
  const data = (await res.json()) as {
    status?: string
    result?: { handle: string; rating?: number; maxRating?: number; rank?: string; contribution?: number }[]
  }
  const u = data.result?.[0]
  if (!u) return null
  return {
    handle: u.handle,
    rating: u.rating ?? null,
    maxRating: u.maxRating ?? null,
    rank: u.rank ?? null,
    contributions: u.contribution ?? null,
  }
}

async function fetchHackerRank(username: string): Promise<CodingProfilesResponse['hackerrank']> {
  const headers = { 'user-agent': 'Mozilla/5.0 (rakesh-swain-portfolio)', accept: 'application/json' }
  const encoded = encodeURIComponent(username)
  const [profileRes, badgesRes] = await Promise.all([
    fetch(`https://www.hackerrank.com/rest/contests/master/hackers/${encoded}`, {
      headers,
      signal: AbortSignal.timeout(9000),
    }).catch(() => null),
    fetch(`https://www.hackerrank.com/rest/hackers/${encoded}/badges`, {
      headers,
      signal: AbortSignal.timeout(9000),
    }).catch(() => null),
  ])

  if (!profileRes?.ok && !badgesRes?.ok) return null

  const profileJson = profileRes?.ok
    ? ((await profileRes.json().catch(() => null)) as {
        model?: {
          username?: string
          name?: string
          school?: string
          country?: string
          jobs_headline?: string
          created_at?: string
        }
      } | null)
    : null
  const model = profileJson?.model
  if (!model?.username && !badgesRes?.ok) return null

  const badgesJson = badgesRes?.ok
    ? ((await badgesRes.json().catch(() => null)) as {
        models?: {
          badge_name?: string
          stars?: number
          solved?: number
          total_challenges?: number
          total_points?: number
        }[]
      } | null)
    : null

  const badges: HackerRankBadge[] = (badgesJson?.models ?? [])
    .filter((b) => b.badge_name)
    .map((b) => ({
      name: b.badge_name as string,
      stars: b.stars ?? 0,
      solved: b.solved ?? 0,
      totalChallenges: b.total_challenges ?? 0,
      points: b.total_points ?? 0,
    }))
    .sort((a, b) => b.stars - a.stars || b.solved - a.solved)

  const earned = badges.filter((b) => b.stars > 0)
  return {
    username: model?.username ?? username,
    name: model?.name ?? username,
    school: model?.school || null,
    country: model?.country || null,
    headline: model?.jobs_headline || null,
    joinedYear: model?.created_at ? Number(model.created_at.slice(0, 4)) : null,
    profileUrl: `https://www.hackerrank.com/profile/${username}`,
    badges,
    earnedBadges: earned.length,
    topBadge: earned[0] ?? badges[0] ?? null,
  }
}

export async function GET() {
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return NextResponse.json(cached.data)
  }

  const lcUser = (process.env.LEETCODE_USERNAME || '').trim()
  const cfHandle = (process.env.CODEFORCES_HANDLE || '').trim()
  // HackerRank is Rakesh's only coding profile; env can override the default handle.
  const hrUser = (process.env.HACKERRANK_USERNAME || 'swainrakeshkuma1').trim()

  let leetcode: CodingProfilesResponse['leetcode'] = null
  let codeforces: CodingProfilesResponse['codeforces'] = null
  let hackerrank: CodingProfilesResponse['hackerrank'] = null
  let live = false

  if (lcUser) {
    try {
      leetcode = await fetchLeetCode(lcUser)
      if (leetcode) live = true
    } catch {
      leetcode = null
    }
  }
  if (cfHandle) {
    try {
      codeforces = await fetchCodeforces(cfHandle)
      if (codeforces) live = true
    } catch {
      codeforces = null
    }
  }

  if (hrUser) {
    try {
      hackerrank = await fetchHackerRank(hrUser)
      if (hackerrank) live = true
    } catch {
      hackerrank = null
    }
  }

  if (!live) return NextResponse.json(emptyData())

  const data: CodingProfilesResponse = {
    leetcode,
    codeforces,
    hackerrank,
    live,
  }
  cached = { data, at: Date.now() }
  return NextResponse.json(data)
}
