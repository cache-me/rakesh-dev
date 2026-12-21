'use client'

import { useEffect, useState } from 'react'

import type { CodingProfilesResponse } from '@/app/api/coding-profiles/route'

export function CodingProfilesSection() {
  const [data, setData] = useState<CodingProfilesResponse | null>(null)

  useEffect(() => {
    let active = true
    fetch('/api/coding-profiles')
      .then((r) => r.json())
      .then((d: CodingProfilesResponse) => {
        if (active) setData(d)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  if (!data) {
    return (
      <section className="relative z-30 mx-auto w-full bg-[#FEFCF4] px-6 py-16 md:px-12">
        <div className="mx-auto max-w-[1280px] animate-pulse rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/50 p-8">
          <div className="h-5 w-48 rounded bg-[#9BA1A5]/25" />
          <div className="mt-4 h-24 w-full rounded bg-[#9BA1A5]/20" />
        </div>
      </section>
    )
  }

  return (
    <section id="coding-profiles" className="relative z-30 mx-auto w-full scroll-mt-24 bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#9BA1A5]/25 pb-5">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
              [ PROBLEM SOLVING · {data.live ? 'LIVE STATS' : 'SNAPSHOT'} ]
            </span>
            <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
              Coding Profiles
            </h2>
          </div>
          <div className="flex gap-2">
            {data.leetcode && (
              <a
                href={`https://leetcode.com/u/${data.leetcode.username}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono-code rounded-full border border-[#2D6DC4]/30 px-4 py-2 text-xs text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-white"
              >
                LeetCode ↗
              </a>
            )}
            {data.codeforces && (
              <a
                href={`https://codeforces.com/profile/${data.codeforces.handle}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono-code rounded-full border border-[#2D6DC4]/30 px-4 py-2 text-xs text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-white"
              >
                Codeforces ↗
              </a>
            )}
            {data.hackerrank && (
              <a
                href={data.hackerrank.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono-code rounded-full border border-[#2D6DC4]/30 px-4 py-2 text-xs text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-white"
              >
                HackerRank ↗
              </a>
            )}
          </div>
        </div>

        {!data.leetcode && !data.codeforces && !data.hackerrank ? (
          <p className="font-mono-code mt-6 rounded-2xl border border-dashed border-[#9BA1A5]/40 bg-[#F1EFED]/50 p-6 text-xs leading-relaxed text-[#151515]/70">
            Add HACKERRANK_USERNAME (or LEETCODE_USERNAME / CODEFORCES_HANDLE) to .env to show live stats here.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {data.leetcode && (
              <div className="rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-writer text-xl text-[#151515]">
                    LeetCode <span className="font-mono-code text-xs font-normal text-[#9BA1A5]">@{data.leetcode.username}</span>
                  </h3>
                  {data.leetcode.contestRating && (
                    <span className="font-mono-code rounded-full bg-[#FAD13B] px-2.5 py-1 text-[11px] font-bold text-[#151515]">
                      Rating {data.leetcode.contestRating}
                    </span>
                  )}
                </div>
                <p className="font-writer mt-4 text-4xl text-[#2D6DC4]">
                  {data.leetcode.solved}
                  <span className="font-mori text-sm text-[#9BA1A5]"> problems solved</span>
                </p>
                <div className="mt-4 space-y-2">
                  {[
                    ['Easy', data.leetcode.easy, 'bg-emerald-500'],
                    ['Medium', data.leetcode.medium, 'bg-[#FAD13B]'],
                    ['Hard', data.leetcode.hard, 'bg-rose-500'],
                  ].map(([label, val, color]) => (
                    <div key={String(label)} className="flex items-center gap-3">
                      <span className="font-mono-code w-14 text-xs text-[#151515]/75">{label}</span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F1EFED]">
                        <div
                          className={String(color) + ' h-full rounded-full transition-all'}
                          style={{ width: `${data.leetcode ? Math.min(100, (Number(val) / Math.max(1, data.leetcode.solved)) * 100) : 0}%` }}
                        />
                      </div>
                      <span className="font-mono-code w-10 text-right text-xs text-[#151515]">{String(val)}</span>
                    </div>
                  ))}
                </div>
                {data.leetcode.ranking && (
                  <p className="font-mono-code mt-4 text-[11px] text-[#9BA1A5]">Global rank #{data.leetcode.ranking.toLocaleString()}</p>
                )}
              </div>
            )}

            {data.codeforces && (
              <div className="rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-writer text-xl text-[#151515]">
                    Codeforces <span className="font-mono-code text-xs font-normal text-[#9BA1A5]">@{data.codeforces.handle}</span>
                  </h3>
                  {data.codeforces.rank && (
                    <span className="font-mono-code rounded-full bg-[#2D6DC4] px-2.5 py-1 text-[11px] font-bold capitalize text-white">
                      {data.codeforces.rank}
                    </span>
                  )}
                </div>
                <p className="font-writer mt-4 text-4xl text-[#2D6DC4]">
                  {data.codeforces.rating ?? '—'}
                  <span className="font-mori text-sm text-[#9BA1A5]"> current rating</span>
                </p>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    ['Max Rating', data.codeforces.maxRating],
                    ['Contribution', data.codeforces.contributions],
                    ['Problems', data.leetcode ? data.leetcode.solved : '—'],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="rounded-xl bg-[#F1EFED]/70 p-3 text-center">
                      <p className="font-writer text-xl text-[#151515]">{v ?? '—'}</p>
                      <p className="font-mono-code mt-0.5 text-[10px] uppercase text-[#9BA1A5]">{k}</p>
                    </div>
                  ))}
                </div>
                <p className="font-mono-code mt-4 text-[11px] text-[#9BA1A5]">Competitive programming · contest-proven problem solving</p>
              </div>
            )}

            {data.hackerrank && (
              <div
                className={`rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 shadow-xs ${
                  !data.leetcode && !data.codeforces ? 'md:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-writer text-xl text-[#151515]">
                    HackerRank{' '}
                    <span className="font-mono-code text-xs font-normal text-[#9BA1A5]">@{data.hackerrank.username}</span>
                  </h3>
                  {data.hackerrank.topBadge && data.hackerrank.topBadge.stars > 0 && (
                    <span className="font-mono-code shrink-0 rounded-full bg-[#FAD13B] px-2.5 py-1 text-[11px] font-bold text-[#151515]">
                      ★ {data.hackerrank.topBadge.stars}/5 · {data.hackerrank.topBadge.name}
                    </span>
                  )}
                </div>
                <p className="font-writer mt-4 text-4xl text-[#2D6DC4]">
                  {data.hackerrank.topBadge?.solved ?? 0}
                  <span className="font-mori text-sm text-[#9BA1A5]">
                    {' '}
                    problems solved{data.hackerrank.topBadge ? ` · ${data.hackerrank.topBadge.name} badge` : ''}
                  </span>
                </p>

                <div className="mt-4 space-y-2">
                  {data.hackerrank.badges
                    .filter((b) => b.stars > 0)
                    .map((b) => (
                      <div
                        key={b.name}
                        className="flex items-center justify-between gap-3 rounded-xl bg-[#F1EFED]/70 px-3.5 py-2.5"
                      >
                        <div>
                          <p className="font-mori-semibold text-sm text-[#151515]">{b.name}</p>
                          <p className="font-mono-code text-[10px] text-[#9BA1A5]">
                            {b.solved} solved · {b.totalChallenges} challenges
                          </p>
                        </div>
                        <span className="shrink-0 text-base tracking-widest" aria-label={`${b.stars} of 5 stars`}>
                          <span className="text-amber-500">{'★'.repeat(b.stars)}</span>
                          <span className="text-[#9BA1A5]/50">{'★'.repeat(Math.max(0, 5 - b.stars))}</span>
                        </span>
                      </div>
                    ))}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    ['Badges Earned', `${data.hackerrank.earnedBadges}/${data.hackerrank.badges.length}`],
                    ['School', data.hackerrank.school ?? '—'],
                    ['On HackerRank Since', data.hackerrank.joinedYear ?? '—'],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="rounded-xl bg-[#F1EFED]/70 p-3 text-center">
                      <p className={`font-writer leading-tight ${String(v).length > 12 ? 'text-sm' : 'text-xl'}`}>
                        {v ?? '—'}
                      </p>
                      <p className="font-mono-code mt-0.5 text-[10px] uppercase text-[#9BA1A5]">{k}</p>
                    </div>
                  ))}
                </div>
                {data.hackerrank.headline && (
                  <p className="font-mono-code mt-4 text-[11px] text-[#9BA1A5]">
                    “{data.hackerrank.headline}”
                    {data.hackerrank.country ? ` · ${data.hackerrank.country}` : ''}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
