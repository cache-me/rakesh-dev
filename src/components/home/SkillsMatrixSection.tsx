'use client'

import Link from 'next/link'
import { useState } from 'react'

import type { Project } from '@/lib/content/types'
import { cn } from '@/lib/utils'

const SKILL_GROUPS: { group: string; skills: { name: string; level: string }[] }[] = [
  {
    group: 'Frontend & UI',
    skills: [
      { name: 'React', level: 'Primary' },
      { name: 'Next.js', level: 'Primary' },
      { name: 'TypeScript', level: 'Primary' },
      { name: 'Tailwind CSS', level: 'Regular' },
      { name: 'shadcn/ui', level: 'Regular' },
    ],
  },
  {
    group: 'Backend & APIs',
    skills: [
      { name: 'Node.js', level: 'Primary' },
      { name: 'NestJS', level: 'Primary' },
      { name: 'tRPC', level: 'Primary' },
      { name: 'ts-rest', level: 'Regular' },
      { name: 'Express.js', level: 'Regular' },
    ],
  },
  {
    group: 'Data & Tooling',
    skills: [
      { name: 'MongoDB', level: 'Regular' },
      { name: 'Prisma', level: 'Regular' },
      { name: 'Git', level: 'Regular' },
      { name: 'GitHub', level: 'Regular' },
    ],
  },
  {
    group: 'Domain & Integrations',
    skills: [
      { name: 'E-Governance', level: 'Primary' },
      { name: 'Payment Gateways', level: 'Regular' },
      { name: 'Aadhaar Auth', level: 'Regular' },
      { name: 'AI Agents', level: 'Exploring' },
    ],
  },
]

export function SkillsMatrixSection({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<string | null>(null)

  const matchingProjects = selected
    ? projects.filter((p) => {
        const hay = `${p.title} ${p.summary} ${p.techStack.join(' ')}`.toLowerCase()
        const key = selected.toLowerCase().split(' ')[0]
        return hay.includes(key)
      })
    : projects.slice(0, 3)

  return (
    <section className="relative z-30 mx-auto w-full bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#9BA1A5]/25 pb-5">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
              [ INTERACTIVE TECH MATRIX · CLICK ANY SKILL TO FILTER WORK ]
            </span>
            <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
              Skills & Proof of Work
            </h2>
          </div>
          {selected && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="font-mono-code cursor-pointer rounded-full border border-[#2D6DC4]/30 px-3.5 py-1.5 text-xs text-[#2D6DC4] hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
            >
              Clear filter: {selected} ✕
            </button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {SKILL_GROUPS.map((g) => (
              <div key={g.group} className="rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/50 p-5">
                <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">{g.group}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {g.skills.map((s) => {
                    const active = selected === s.name
                    return (
                      <button
                        key={s.name}
                        type="button"
                        onClick={() => setSelected(active ? null : s.name)}
                        className={cn(
                          'font-mono-code inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all',
                          active
                            ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]'
                            : 'border-[#9BA1A5]/30 bg-[#FEFCF4] text-[#151515] hover:border-[#2D6DC4] hover:text-[#2D6DC4]',
                        )}
                      >
                        <span>{s.name}</span>
                        <span className={cn('text-[9px] uppercase', active ? 'text-[#FAD13B]' : 'text-[#9BA1A5]')}>
                          {s.level}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#2D6DC4]/20 bg-[#FEFCF4] p-6 lg:col-span-5">
            <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#2D6DC4]">
              {selected ? `PROJECTS USING ${selected.toUpperCase()}` : 'FEATURED SHIPPED SYSTEMS'}
            </p>
            <div className="mt-4 space-y-3">
              {(matchingProjects.length > 0 ? matchingProjects : projects.slice(0, 2)).map((p) => (
                <Link
                  key={p.slug}
                  href={`/projects/${p.slug}`}
                  className="block rounded-xl border border-[#9BA1A5]/25 bg-[#F1EFED]/45 p-4 transition-colors hover:border-[#2D6DC4] hover:bg-[#FEFCF4]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-writer text-lg text-[#2D6DC4]">{p.title}</h3>
                    <span className="font-mono-code text-[10px] text-[#9BA1A5]">{p.year} →</span>
                  </div>
                  <p className="font-mori mt-1 line-clamp-2 text-xs text-[#151515]/80">{p.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
