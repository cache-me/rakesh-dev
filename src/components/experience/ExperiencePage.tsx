'use client'

import { motion } from 'motion/react'
import Link from 'next/link'

import { useCursor } from '@/components/site/cursor-context'
import type { ExperienceItem } from '@/lib/content/types'

export function ExperiencePage({ items }: { items: ExperienceItem[] }) {
  const { hover } = useCursor()

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] pb-24 pt-28 text-[#2D6DC4] md:pt-36">
      <div className="mx-auto max-w-[1160px] px-6 md:px-12">
        <div className="border-b border-[#9BA1A5]/25 pb-12">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">[ CAREER TIMELINE & IMPACT ]</span>
          <h1 className="font-writer mt-3 text-5xl leading-[0.98] tracking-[-0.04em] text-[#2D6DC4] sm:text-6xl md:text-7xl">
            Work <span className="font-script text-[1.15em] font-normal">experience</span>
          </h1>
          <p className="font-writer-text mt-4 max-w-xl text-base leading-[1.55] text-[#2D6DC4]/85 md:text-lg">
            Teams I&apos;ve shipped with, systems I&apos;ve architected, and the measurable outcomes along the way.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          {items.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
              className="rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/55 p-7 transition-colors hover:border-[#2D6DC4]/45 md:p-10"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <span className="font-mono-code text-xs tabular-nums text-[#2D6DC4]">{item.period}</span>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="font-mori-semibold rounded bg-[#FAD13B] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[#151515]">
                      {item.type}
                    </span>
                    <span className="font-mori text-xs text-[#9BA1A5]">{item.location}</span>
                  </div>
                  <div className="mt-5">
                    {item.companyUrl ? (
                      <a
                        href={item.companyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...hover('arrow')}
                        className="font-writer inline-flex items-center gap-1.5 text-xl text-[#2D6DC4] underline underline-offset-4 hover:text-[#151515]"
                      >
                        <span>{item.company}</span>
                        <span aria-hidden="true" className="text-xs">
                          ↗
                        </span>
                      </a>
                    ) : (
                      <p className="font-writer text-xl text-[#2D6DC4]">{item.company}</p>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <h2 className="font-writer text-3xl tracking-[-0.03em] text-[#151515] sm:text-4xl">{item.role}</h2>
                  <p className="font-writer-text mt-3 text-base leading-[1.6] text-[#151515]/80 md:text-lg">{item.summary}</p>

                  {item.highlights.length > 0 && (
                    <ul className="mt-6 space-y-3 border-t border-[#9BA1A5]/25 pt-5">
                      {item.highlights.map((point) => (
                        <li key={point} className="font-writer-text flex items-start gap-3 text-sm leading-[1.6] text-[#151515]/85 md:text-base">
                          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2D6DC4]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.techStack.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {item.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono-code rounded-md border border-[#2D6DC4]/20 bg-[#FEFCF4] px-2.5 py-1 text-[11px] text-[#2D6DC4]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#2D6DC4]/20 bg-[#2D6DC4] p-8 text-[#FEFCF4] sm:flex-row md:p-10">
          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#FEFCF4]/75">[ OPEN TO NEW CHALLENGES ]</p>
            <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em]">Want to build something together?</h2>
          </div>
          <Link
            href="/work-with-me"
            {...hover('arrow')}
            className="font-mori-semibold inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#FAD13B] px-6 py-3.5 text-xs uppercase tracking-[0.08em] text-[#151515] transition-transform duration-150 hover:scale-[1.03]"
          >
            <span>WORK WITH ME</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  )
}
