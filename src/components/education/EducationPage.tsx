'use client'

import { motion } from 'motion/react'

import type { EducationItem } from '@/lib/content/types'

export function EducationPage({ items }: { items: EducationItem[] }) {
  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] pb-24 pt-28 text-[#2D6DC4] md:pt-36">
      <div className="mx-auto max-w-[1160px] px-6 md:px-12">
        <div className="border-b border-[#9BA1A5]/25 pb-12">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">[ DEGREES & CERTIFICATIONS ]</span>
          <h1 className="font-writer mt-3 text-5xl leading-[0.98] tracking-[-0.04em] text-[#2D6DC4] sm:text-6xl md:text-7xl">
            Academic <span className="font-script text-[1.15em] font-normal">foundations</span>
          </h1>
          <p className="font-writer-text mt-4 max-w-xl text-base leading-[1.55] text-[#2D6DC4]/85 md:text-lg">
            Formal computer science fundamentals, certifications, and the communities that shaped how I think about software.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          {items.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              className="rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/55 p-7 transition-colors hover:border-[#2D6DC4]/45 md:p-10"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <span className="font-mono-code text-xs tabular-nums text-[#2D6DC4]">{item.period}</span>
                  {item.grade && (
                    <div className="mt-2">
                      <span className="font-mori-semibold inline-block rounded bg-[#FAD13B] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[#151515]">
                        {item.grade}
                      </span>
                    </div>
                  )}
                  <p className="font-writer mt-5 text-xl text-[#2D6DC4]">{item.institution}</p>
                  {item.location && <p className="font-mori mt-1 text-xs text-[#9BA1A5]">{item.location}</p>}
                </div>

                <div className="lg:col-span-8">
                  <h2 className="font-writer text-3xl tracking-[-0.03em] text-[#151515] sm:text-4xl">{item.degree}</h2>
                  {item.summary && (
                    <p className="font-writer-text mt-3 text-base leading-[1.6] text-[#151515]/80 md:text-lg">{item.summary}</p>
                  )}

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

                  {item.coursework.length > 0 && (
                    <div className="mt-6">
                      <p className="font-mori mb-2.5 text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">KEY COURSEWORK & FOCUS</p>
                      <div className="flex flex-wrap gap-2">
                        {item.coursework.map((course) => (
                          <span
                            key={course}
                            className="font-mono-code rounded-md border border-[#2D6DC4]/20 bg-[#FEFCF4] px-2.5 py-1 text-[11px] text-[#2D6DC4]"
                          >
                            {course}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </main>
  )
}
