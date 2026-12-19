'use client'

import { useEffect, useState } from 'react'

import type { GitHubStatsResponse } from '@/app/api/github/route'
import { cn } from '@/lib/utils'

const CELL_COLORS = ['bg-[#F1EFED]', 'bg-[#2D6DC4]/25', 'bg-[#2D6DC4]/50', 'bg-[#2D6DC4]/75', 'bg-[#2D6DC4]']

export function GitHubActivitySection() {
  const [data, setData] = useState<GitHubStatsResponse | null>(null)

  useEffect(() => {
    let active = true
    fetch('/api/github')
      .then((r) => r.json())
      .then((json: GitHubStatsResponse) => {
        if (active) setData(json)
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
          <div className="h-5 w-40 rounded bg-[#9BA1A5]/25" />
          <div className="mt-4 h-28 w-full rounded bg-[#9BA1A5]/20" />
        </div>
      </section>
    )
  }

  return (
    <section className="relative z-30 mx-auto w-full bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#9BA1A5]/25 pb-5">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
              [ OPEN SOURCE & SHIPPING VELOCITY · {data.live ? 'LIVE GITHUB' : 'SNAPSHOT'} ]
            </span>
            <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
              GitHub Activity
            </h2>
          </div>
          <a
            href={data.profileUrl}
            target="_blank"
            rel="noreferrer"
            className="font-mono-code inline-flex items-center gap-2 rounded-full border border-[#2D6DC4]/30 px-4 py-2 text-xs text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
          >
            @{data.username} ↗
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Stats + Heatmap */}
          <div className="rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 shadow-xs lg:col-span-5">
            <div className="grid grid-cols-3 gap-3">
              {[
                ['Public Repos', data.publicRepos],
                ['Total Stars', data.totalStars],
                ['Followers', data.followers],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-xl bg-[#F1EFED]/70 p-3">
                  <p className="font-mono-code text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">{label}</p>
                  <p className="font-writer mt-1 text-2xl text-[#2D6DC4]">{val}</p>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">16-WEEK CONTRIBUTION HEATMAP</p>
                <div className="flex items-center gap-1">
                  {CELL_COLORS.map((c, i) => (
                    <span key={i} className={cn('h-2.5 w-2.5 rounded-[2px]', c)} />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-16 gap-1.5 overflow-x-auto py-1">
                {data.heatmap.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-1.5">
                    {week.map((level, di) => (
                      <span
                        key={di}
                        title={`Activity level ${level}`}
                        className={cn('h-3 w-3 rounded-[3px] transition-transform hover:scale-125', CELL_COLORS[level] ?? CELL_COLORS[0])}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <p className="font-mono-code mb-2 text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">TOP LANGUAGES</p>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#F1EFED]">
                {data.topLanguages.map((lang, i) => (
                  <div
                    key={lang.name}
                    style={{ width: `${lang.pct}%` }}
                    className={cn(
                      i === 0 && 'bg-[#2D6DC4]',
                      i === 1 && 'bg-[#FAD13B]',
                      i === 2 && 'bg-[#151515]',
                      i === 3 && 'bg-[#9BA1A5]',
                    )}
                  />
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-3">
                {data.topLanguages.map((lang) => (
                  <span key={lang.name} className="font-mono-code text-[11px] text-[#151515]/80">
                    {lang.name} <span className="text-[#9BA1A5]">{lang.pct}%</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Top / Active Repositories */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {data.repos.map((repo) => (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/45 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2D6DC4]/45 hover:bg-[#FEFCF4]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-writer text-lg text-[#2D6DC4] group-hover:underline">{repo.name}</h3>
                    <span className="font-mono-code text-[10px] text-[#9BA1A5]">↗</span>
                  </div>
                  <p className="font-mori mt-2 line-clamp-2 text-xs leading-relaxed text-[#151515]/75">{repo.description}</p>
                </div>
                <div className="font-mono-code mt-4 flex items-center justify-between text-[11px] text-[#9BA1A5]">
                  <span className="rounded bg-[#2D6DC4]/10 px-2 py-0.5 text-[#2D6DC4]">{repo.language}</span>
                  <span>
                    ★ {repo.stars} · ⑂ {repo.forks}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
