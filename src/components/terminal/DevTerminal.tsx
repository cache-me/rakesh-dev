'use client'

import Link from 'next/link'
import { useState } from 'react'

import type { ExperienceItem, Profile, Project } from '@/lib/content/types'

interface Line {
  type: 'cmd' | 'out'
  text: string
}

const WELCOME: Line[] = [
  { type: 'out', text: 'Rakesh Swain Portfolio OS v2.6 (Next.js 15 + Payload CMS + Postgres + Claude RAG)' },
  { type: 'out', text: 'Type "help" to see available commands, or click a quick command below.' },
]

export function DevTerminal({
  profile,
  projects,
  experiences,
}: {
  profile: Profile
  projects: Project[]
  experiences: ExperienceItem[]
}) {
  const [lines, setLines] = useState<Line[]>(WELCOME)
  const [input, setInput] = useState('')

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return
    if (cmd === 'clear') {
      setLines([])
      setInput('')
      return
    }

    let output = ''
    if (cmd === 'help') {
      output = [
        'Available commands:',
        '  whoami            — Candidate summary',
        '  ls projects       — List shipped case studies',
        '  cat skills        — Core engineering stack',
        '  experience        — Work history timeline',
        '  contact           — Email, GitHub, LinkedIn, Phone',
        '  neofetch          — Portfolio system specs',
        '  sudo hire-rakesh  — Instant hiring shortcut',
        '  clear             — Clear terminal',
      ].join('\n')
    } else if (cmd === 'whoami') {
      output = `${profile.name} — ${profile.role}\n${profile.bio}`
    } else if (cmd === 'ls projects' || cmd === 'projects') {
      output = projects.map((p, i) => `0${i + 1}. ${p.title} (${p.year}) — /projects/${p.slug}`).join('\n')
    } else if (cmd === 'cat skills' || cmd === 'skills') {
      const skills = Array.from(new Set(projects.flatMap((p) => p.techStack))).join(' · ')
      output = skills || 'TypeScript · React · Next.js · Node.js · PostgreSQL · Docker · AI/RAG'
    } else if (cmd === 'experience') {
      output = experiences.map((e) => `• ${e.role} @ ${e.company} (${e.period})`).join('\n')
    } else if (cmd === 'contact') {
      output = `Email:    ${profile.email}\nPhone:    ${profile.phone || '+91 78946 82213'}\nGitHub:   ${profile.githubUrl}\nLinkedIn: ${profile.linkedinUrl}`
    } else if (cmd === 'neofetch') {
      output = [
        '   ____  ____       rakesh@portfolio',
        '  |  _ \\/ ___|      ----------------',
        '  | |_) \\___ \\      Stack:   Next.js 15, React 19, TypeScript',
        '  |  _ < ___) |     Backend: Payload CMS 3, PostgreSQL, MinIO',
        '  |_| \\_\\____/      AI:      Claude Sonnet 5.5 + RAG Vector DB',
        '                    Status:  Open to Engineering Roles',
      ].join('\n')
    } else if (cmd === 'sudo hire-rakesh') {
      output = '✓ Permission granted! Opening /work-with-me or email rakeshswain2k26@gmail.com to schedule an interview.'
    } else {
      output = `bash: ${cmd}: command not found. Try "help".`
    }

    setLines((prev) => [...prev, { type: 'cmd', text: `rakesh@portfolio:~$ ${raw}` }, { type: 'out', text: output }])
    setInput('')
  }

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] px-6 pb-20 pt-28 text-[#151515] md:px-12">
      <div className="mx-auto max-w-[960px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">[ DEVELOPER CLI MODE ]</span>
            <h1 className="font-writer mt-1 text-3xl text-[#2D6DC4] md:text-5xl">Interactive Terminal</h1>
          </div>
          <Link
            href="/resume"
            className="font-mono-code rounded-full border border-[#2D6DC4]/30 px-4 py-2 text-xs text-[#2D6DC4] hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
          >
            Open ATS Resume ↗
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#2D6DC4]/30 bg-[#151515] text-[#FEFCF4] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <span className="h-3 w-3 rounded-full bg-[#FAD13B]" />
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
            </div>
            <span className="font-mono-code text-[11px] text-[#9BA1A5]">rakesh@portfolio:~</span>
            <span className="font-mono-code text-[10px] text-[#FAD13B]">zsh</span>
          </div>

          <div className="font-mono-code max-h-[420px] min-h-[340px] space-y-2.5 overflow-y-auto p-5 text-xs leading-relaxed">
            {lines.map((l, i) => (
              <pre
                key={i}
                className={l.type === 'cmd' ? 'whitespace-pre-wrap text-[#FAD13B]' : 'whitespace-pre-wrap text-[#FEFCF4]/90'}
              >
                {l.text}
              </pre>
            ))}

            <form
              onSubmit={(e) => {
                e.preventDefault()
                run(input)
              }}
              className="flex items-center gap-2 pt-2"
            >
              <span className="shrink-0 text-emerald-400">rakesh@portfolio:~$</span>
              <input
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="type a command (e.g. neofetch)…"
                className="w-full bg-transparent text-[#FEFCF4] outline-none placeholder:text-white/30"
              />
            </form>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-white/10 bg-white/[0.03] px-5 py-3">
            {['whoami', 'ls projects', 'cat skills', 'experience', 'neofetch', 'sudo hire-rakesh', 'clear'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => run(c)}
                className="font-mono-code cursor-pointer rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#FEFCF4]/85 transition-colors hover:border-[#FAD13B] hover:text-[#FAD13B]"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
