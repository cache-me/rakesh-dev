'use client'

import { useEffect, useState } from 'react'

import type { Profile, Project } from '@/lib/content/types'

export function SharePackSection({ profile, projects }: { profile: Profile; projects: Project[] }) {
  const [copied, setCopied] = useState(false)
  const [origin, setOrigin] = useState('')

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  const skills = Array.from(new Set(projects.flatMap((p) => p.techStack))).slice(0, 10)
  const topProjects = projects.slice(0, 3)

  const pack = [
    `Sharing Rakesh Swain's profile for Full-Stack Developer roles:`,
    ``,
    `• ${profile.bio}`,
    `• Stack: ${skills.join(', ')}`,
    ...topProjects.map((p) => `• ${p.title} — ${p.summary}`),
    ``,
    `Resume: ${origin}/resume`,
    `Portfolio: ${origin}`,
    `Contact: ${profile.email}${profile.phone ? ` · ${profile.phone}` : ''} · ${profile.linkedinUrl}`,
    `Availability: Open to interviews · Based in Dehradun, India (IST)`,
    `Book a 15-min intro call: ${origin}/work-with-me`,
  ].join('\n')

  const copyPack = async () => {
    try {
      await navigator.clipboard.writeText(pack)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = pack
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const encoded = encodeURIComponent(pack)
  const shareLinks = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${encoded}` },
    { label: 'Email', href: `mailto:?subject=${encodeURIComponent('Candidate: Rakesh Swain — Full-Stack Engineer')}&body=${encoded}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(origin)}` },
  ]

  return (
    <section id="share-pack" className="relative z-30 mx-auto w-full scroll-mt-24 bg-[#F1EFED] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="border-b border-[#9BA1A5]/25 pb-5">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
            [ FORWARD-READY · 10-SECOND COPY ]
          </span>
          <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
            Forward to your hiring team
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 lg:col-span-7">
            <pre className="font-mono-code whitespace-pre-wrap text-xs leading-relaxed text-[#151515]/85">{pack}</pre>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6">
              <p className="font-mori text-sm leading-relaxed text-[#151515]/80">
                One click copies a complete, ready-to-send candidate summary — resume link, top projects,
                stack and contact details included. Perfect for Slack, email, or a referral DM.
              </p>
              <button
                type="button"
                onClick={() => void copyPack()}
                className="font-mori-semibold mt-4 w-full cursor-pointer rounded-xl bg-[#FAD13B] py-3 text-xs uppercase tracking-[0.08em] text-[#151515] transition-transform hover:scale-[1.01]"
              >
                {copied ? '✓ Copied to clipboard!' : 'Copy Recruiter Share Pack ⧉'}
              </button>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {shareLinks.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono-code rounded-lg border border-[#2D6DC4]/30 py-2 text-center text-[11px] text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-white"
                  >
                    {l.label} ↗
                  </a>
                ))}
              </div>
            </div>
            <p className="font-mono-code px-1 text-[10px] leading-relaxed text-[#9BA1A5]">
              Recruiters: no rewriting needed — paste this anywhere and Rakesh&apos;s full profile travels with it.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
