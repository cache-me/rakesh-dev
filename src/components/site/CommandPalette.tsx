'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import type { Profile } from '@/lib/content/types'
import { cn } from '@/lib/utils'

interface CommandItem {
  id: string
  label: string
  hint: string
  category: 'Navigate' | 'Recruiter' | 'Links'
  action: () => void
}

type ShellProfile = Pick<Profile, 'name' | 'role' | 'email' | 'linkedinUrl' | 'githubUrl'>

export function CommandPalette({ profile }: { profile: ShellProfile }) {
  const router = useRouter()
  const [cmdOpen, setCmdOpen] = useState(false)
  const [recruiterOpen, setRecruiterOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const commands = useMemo<CommandItem[]>(
    () => [
      { id: 'recruiter', label: 'Open 60-Second Recruiter Summary', hint: 'Quick Brief', category: 'Recruiter', action: () => setRecruiterOpen(true) },
      { id: 'resume', label: 'Interactive Resume & PDF Download', hint: '/resume', category: 'Recruiter', action: () => router.push('/resume') },
      { id: 'jd', label: 'AI Job Description Match Analyzer', hint: '/#jd-match', category: 'Recruiter', action: () => router.push('/#jd-match') },
      { id: 'work-with-me', label: 'Hire / Book a Call', hint: '/work-with-me', category: 'Recruiter', action: () => router.push('/work-with-me') },
      { id: 'recruiter-faq', label: 'Recruiter FAQ & Hiring Snapshot', hint: '/#recruiter-snapshot', category: 'Recruiter', action: () => router.push('/#recruiter-snapshot') },
      { id: 'video-intro', label: '60-Second Video Intro', hint: '/#video-intro', category: 'Recruiter', action: () => router.push('/#video-intro') },
      { id: 'coding-profiles', label: 'LeetCode & Codeforces Stats', hint: '/#coding-profiles', category: 'Recruiter', action: () => router.push('/#coding-profiles') },
      { id: 'share-pack', label: 'Copy Recruiter Share Pack', hint: '/#share-pack', category: 'Recruiter', action: () => router.push('/#share-pack') },
      { id: 'jd-resume', label: 'JD-Tailored Resume Generator', hint: '/#jd-resume', category: 'Recruiter', action: () => router.push('/#jd-resume') },
      { id: 'tz-overlap', label: 'Timezone Overlap Visualizer', hint: '/#tz-overlap', category: 'Recruiter', action: () => router.push('/#tz-overlap') },
      { id: 'home', label: 'Home', hint: '/', category: 'Navigate', action: () => router.push('/') },
      { id: 'about', label: 'About & 90s Bollywood Player', hint: '/about', category: 'Navigate', action: () => router.push('/about') },
      { id: 'experience', label: 'Work Experience', hint: '/experience', category: 'Navigate', action: () => router.push('/experience') },
      { id: 'education', label: 'Education', hint: '/education', category: 'Navigate', action: () => router.push('/education') },
      { id: 'blogs', label: 'Engineering Blogs', hint: '/blogs', category: 'Navigate', action: () => router.push('/blogs') },
      { id: 'playground', label: 'Playground & Arcade Games', hint: '/playground', category: 'Navigate', action: () => router.push('/playground') },
      { id: 'terminal', label: 'Interactive Developer Terminal (CLI)', hint: '/terminal', category: 'Navigate', action: () => router.push('/terminal') },
      { id: 'interview', label: 'AI Mock Interview — Interview Rakesh', hint: '/interview', category: 'Recruiter', action: () => router.push('/interview') },
      { id: 'github', label: 'Open GitHub Profile', hint: 'github.com/cache-me', category: 'Links', action: () => window.open(profile.githubUrl, '_blank', 'noopener,noreferrer') },
      { id: 'linkedin', label: 'Open LinkedIn Profile', hint: 'linkedin.com', category: 'Links', action: () => window.open(profile.linkedinUrl, '_blank', 'noopener,noreferrer') },
      { id: 'email', label: `Email ${profile.email}`, hint: 'mailto', category: 'Links', action: () => { window.location.href = `mailto:${profile.email}` } },
    ],
    [profile.email, profile.githubUrl, profile.linkedinUrl, router],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter((c) => `${c.label} ${c.hint} ${c.category}`.toLowerCase().includes(q))
  }, [commands, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query, cmdOpen])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((v) => !v)
        setRecruiterOpen(false)
      } else if (e.key === 'Escape') {
        setCmdOpen(false)
        setRecruiterOpen(false)
      }
    }
    const onOpenCmd = () => {
      setRecruiterOpen(false)
      setCmdOpen(true)
    }
    const onOpenRecruiter = () => {
      setCmdOpen(false)
      setRecruiterOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('rs:open-cmd', onOpenCmd)
    window.addEventListener('rs:open-recruiter', onOpenRecruiter)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('rs:open-cmd', onOpenCmd)
      window.removeEventListener('rs:open-recruiter', onOpenRecruiter)
    }
  }, [])

  const runItem = (item: CommandItem) => {
    setCmdOpen(false)
    setQuery('')
    item.action()
  }

  return (
    <>
      {/* Command Palette Modal */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCmdOpen(false)}
            className="fixed inset-0 z-[70] flex items-start justify-center bg-[#151515]/55 px-4 pt-[12vh] backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#2D6DC4]/25 bg-[#FEFCF4] shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-[#9BA1A5]/25 px-4 py-3.5">
                <span className="font-mono-code text-xs text-[#2D6DC4]">⌘K</span>
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault()
                      setActiveIndex((i) => (i + 1) % Math.max(1, filtered.length))
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault()
                      setActiveIndex((i) => (i - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length))
                    } else if (e.key === 'Enter' && filtered[activeIndex]) {
                      e.preventDefault()
                      runItem(filtered[activeIndex])
                    }
                  }}
                  placeholder="Jump to Resume, JD Matcher, Experience, Projects…"
                  className="font-mori w-full bg-transparent text-sm text-[#151515] outline-none placeholder:text-[#9BA1A5]"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="font-mono-code cursor-pointer rounded border border-[#9BA1A5]/35 px-1.5 py-0.5 text-[10px] text-[#9BA1A5] hover:text-[#151515]"
                >
                  ESC
                </button>
              </div>
              <div className="max-h-[340px] overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="font-mori px-3 py-6 text-center text-xs text-[#9BA1A5]">No matching commands.</p>
                ) : (
                  filtered.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => runItem(item)}
                      className={cn(
                        'flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors',
                        idx === activeIndex ? 'bg-[#2D6DC4] text-[#FEFCF4]' : 'text-[#151515] hover:bg-[#F1EFED]',
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'font-mono-code rounded px-1.5 py-0.5 text-[9px] uppercase tracking-[0.06em]',
                            idx === activeIndex ? 'bg-[#FAD13B] text-[#151515]' : 'bg-[#F1EFED] text-[#2D6DC4]',
                          )}
                        >
                          {item.category}
                        </span>
                        <span className="font-mori text-sm">{item.label}</span>
                      </div>
                      <span className={cn('font-mono-code text-[11px]', idx === activeIndex ? 'text-[#FEFCF4]/80' : 'text-[#9BA1A5]')}>
                        {item.hint}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recruiter 60-Second Executive Summary Drawer */}
      <AnimatePresence>
        {recruiterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRecruiterOpen(false)}
            className="fixed inset-0 z-[70] flex justify-end bg-[#151515]/50 backdrop-blur-xs"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-[#FEFCF4] p-7 text-[#151515] shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#9BA1A5]/25 pb-4">
                  <div>
                    <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#2D6DC4]">[ RECRUITER BRIEF · 60 SEC ]</p>
                    <h2 className="font-writer mt-1 text-2xl text-[#2D6DC4]">{profile.name}</h2>
                    <p className="font-mori text-xs text-[#9BA1A5]">{profile.role}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRecruiterOpen(false)}
                    className="font-mono-code cursor-pointer rounded-full border border-[#9BA1A5]/35 px-3 py-1 text-xs text-[#151515] hover:border-[#2D6DC4] hover:text-[#2D6DC4]"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {[
                    ['Experience', 'Since Dec 2022'],
                    ['Employer', 'Prodios Lab'],
                    ['Availability', 'Open to Roles'],
                    ['Location', 'Dehradun · IST'],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl border border-[#9BA1A5]/25 bg-[#F1EFED]/65 p-3">
                      <p className="font-mono-code text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">{k}</p>
                      <p className="font-mori-semibold mt-0.5 text-sm text-[#151515]">{v}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">CORE STACK</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {['TypeScript', 'Next.js', 'React', 'NestJS', 'Node.js', 'tRPC', 'Prisma', 'MongoDB', 'Tailwind CSS', 'shadcn/ui'].map((s) => (
                      <span key={s} className="font-mono-code rounded-full border border-[#2D6DC4]/25 bg-[#2D6DC4]/8 px-2.5 py-1 text-[11px] text-[#2D6DC4]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">TOP 3 HIGHLIGHTS</p>
                  <ul className="font-mori mt-2 space-y-2 text-xs leading-relaxed text-[#151515]/85">
                    <li>• Building e-governance platforms for the Government of Uttarakhand — Apuni Sarkar, UCC and ITDA.</li>
                    <li>• Type-safe full-stack delivery with React, Next.js, NestJS, tRPC and ts-rest — from database to accessible UI.</li>
                    <li>• Integrated Aadhaar authentication and CSC &amp; SBI payment gateways for secure citizen services.</li>
                  </ul>
                </div>
              </div>

              <div className="mt-7 space-y-2.5 border-t border-[#9BA1A5]/25 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setRecruiterOpen(false)
                    router.push('/resume')
                  }}
                  className="font-mori-semibold w-full cursor-pointer rounded-lg bg-[#2D6DC4] py-3 text-xs uppercase tracking-[0.08em] text-[#FEFCF4] transition-opacity hover:opacity-92"
                >
                  View Interactive Resume / Download PDF →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecruiterOpen(false)
                    router.push('/#jd-match')
                  }}
                  className="font-mori-semibold w-full cursor-pointer rounded-lg bg-[#FAD13B] py-3 text-xs uppercase tracking-[0.08em] text-[#151515] transition-opacity hover:opacity-92"
                >
                  Run AI Job Description Match ✦
                </button>
                <div className="flex gap-2 pt-1">
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono-code flex-1 rounded-lg border border-[#9BA1A5]/35 py-2 text-center text-[11px] text-[#151515] hover:border-[#2D6DC4] hover:text-[#2D6DC4]"
                  >
                    Email
                  </a>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono-code flex-1 rounded-lg border border-[#9BA1A5]/35 py-2 text-center text-[11px] text-[#151515] hover:border-[#2D6DC4] hover:text-[#2D6DC4]"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono-code flex-1 rounded-lg border border-[#9BA1A5]/35 py-2 text-center text-[11px] text-[#151515] hover:border-[#2D6DC4] hover:text-[#2D6DC4]"
                  >
                    GitHub
                  </a>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
