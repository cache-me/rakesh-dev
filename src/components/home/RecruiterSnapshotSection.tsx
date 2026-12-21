'use client'

import { useState } from 'react'

import { cn } from '@/lib/utils'

// Edit these values anytime — they are the single source for the snapshot + FAQ below.
const SNAPSHOT = [
  { label: 'Availability', value: 'Open to interviews' },
  { label: 'Notice Period', value: 'Discuss on a call' },
  { label: 'Location', value: 'Dehradun, India (IST)' },
  { label: 'Work Mode', value: "Flexible — let's discuss" },
  { label: 'Role Focus', value: 'Full-Stack Developer (MERN / Next.js)' },
  { label: 'Response Time', value: 'Within 24 hours' },
]

const FAQS = [
  {
    q: 'Are you open to remote roles?',
    a: 'I am based in Dehradun, India (IST) and work with distributed government and product teams. Share your working-hours overlap and I will confirm what works best.',
  },
  {
    q: 'What is your notice period / earliest joining date?',
    a: 'Please reach out and we can align on timelines quickly — the fastest path is a 15-minute intro call from the Work With Me page or a direct email.',
  },
  {
    q: 'Which roles are you best suited for?',
    a: 'Full-stack web applications with the MERN stack and Next.js (React, Node.js, NestJS, TypeScript), and citizen-facing e-governance platforms with secure identity and payment integrations — from database and APIs to accessible UI.',
  },
  {
    q: 'How do interviews usually go?',
    a: 'I am comfortable discussing my e-governance case studies (Apuni Sarkar, UCC Uttarakhand, ITDA Portal), hands-on coding rounds, and frontend/backend deep-dives.',
  },
  {
    q: 'What is the fastest way to reach you?',
    a: 'Use the 15-minute slot picker on Work With Me, the AI chatbot for quick portfolio questions, or email — I reply within 24 hours on working days.',
  },
]

export function RecruiterSnapshotSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <section id="recruiter-snapshot" className="relative z-30 mx-auto w-full scroll-mt-24 bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="border-b border-[#9BA1A5]/25 pb-5">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
            [ FOR RECRUITERS · TRANSPARENCY SNAPSHOT + FAQ ]
          </span>
          <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
            Hiring Snapshot
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Transparency snapshot cards */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-6">
            {SNAPSHOT.map((s) => (
              <div key={s.label} className="rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/60 p-4">
                <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">{s.label}</p>
                <p className="font-mori-semibold mt-1 text-sm text-[#151515]">{s.value}</p>
              </div>
            ))}
            <div className="col-span-2 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
              <p className="font-mono-code text-xs text-emerald-800">Currently interviewing — response within 24 hours</p>
            </div>
          </div>

          {/* FAQ accordion */}
          <div className="lg:col-span-6">
            {FAQS.map((f, i) => {
              const open = openIdx === i
              return (
                <div key={f.q} className="border-b border-[#9BA1A5]/25">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(open ? null : i)}
                    aria-expanded={open}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 py-4 text-left"
                  >
                    <span className="font-mori-semibold text-sm text-[#151515]">{f.q}</span>
                    <span className={cn('font-mono-code shrink-0 text-[#2D6DC4] transition-transform', open && 'rotate-45')}>+</span>
                  </button>
                  {open && <p className="font-mori pb-4 pr-6 text-sm leading-relaxed text-[#151515]/80">{f.a}</p>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
