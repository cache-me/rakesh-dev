'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { useCursor } from '@/components/site/cursor-context'
import type { Project } from '@/lib/content/types'
import { ArchitectureDiagram } from './ArchitectureDiagram'
import { BrowserFrame, displayUrl } from './BrowserFrame'
import { ProjectArtwork } from './ProjectArtwork'
import { ProjectExplainer } from './ProjectExplainer'

const eyebrow = 'font-mori text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]'
const reveal = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 } }

function SectionHeading({ label, title }: { label: string; title: string }) {
  return (
    <div className="mb-8 border-b border-[#9BA1A5]/25 pb-4">
      <span className={eyebrow}>{label}</span>
      <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-4xl">{title}</h2>
    </div>
  )
}

export function CaseStudyPage({ project, more }: { project: Project; more: Project[] }) {
  const { hover, setVariant } = useCursor()
  const [preview, setPreview] = useState<string | null>(null)
  const p = project

  const rows: { label: string; value: React.ReactNode }[] = [
    { label: 'MY ROLE', value: p.role },
    { label: 'CLIENT', value: p.client },
    { label: 'PLATFORM', value: p.platform },
    { label: 'YEAR & SCOPE', value: [p.year, p.scope].filter(Boolean).join(' · ') },
  ]

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] text-[#2D6DC4]">
      <section className="relative h-[66vh] max-h-[800px] min-h-[420px] w-full overflow-hidden bg-[#151515]">
        <div className="h-full w-full">
          <ProjectArtwork cover={p.cover} theme={p.artTheme} variant="color" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#151515]/60 to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#151515]/30 to-transparent" />
      </section>

      <section className="mx-auto max-w-[1280px] px-6 py-16 md:px-12 md:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">[ FULL-STACK ENGINEERING CASE STUDY ]</span>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="font-writer mt-3 text-5xl tracking-[-0.04em] text-[#2D6DC4] sm:text-6xl md:text-7xl"
            >
              {p.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="font-mori mt-3 text-sm uppercase tracking-[0.06em] text-[#9BA1A5]"
            >
              {p.subtitle}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="font-writer-text mt-6 max-w-2xl text-lg leading-[1.55] text-[#2D6DC4]/90 md:text-xl"
            >
              {p.summary}
            </motion.p>
            {p.techStack.length > 0 && (
              <motion.ul
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                className="mt-7 flex flex-wrap gap-2"
              >
                {p.techStack.map((tech) => (
                  <li key={tech} className="font-mono-code rounded-md border border-[#2D6DC4]/20 bg-[#F1EFED]/70 px-2.5 py-1 text-[11px] text-[#2D6DC4]">
                    {tech}
                  </li>
                ))}
              </motion.ul>
            )}
          </div>
          <div className="flex flex-col justify-center lg:col-span-5">
            <dl className="divide-y divide-[#9BA1A5]/25 border-y border-[#9BA1A5]/25">
              {rows
                .filter((row) => row.value)
                .map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-4 py-3.5">
                    <dt className="font-mori text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">{row.label}</dt>
                    <dd className="font-writer text-right text-base tabular-nums text-[#2D6DC4]">{row.value}</dd>
                  </div>
                ))}
              {[
                { label: 'LIVE PRODUCT', url: p.liveUrl },
                { label: 'SOURCE CODE', url: p.repoUrl },
              ]
                .filter((link) => link.url)
                .map((link) => (
                  <div key={link.label} className="flex items-baseline justify-between gap-4 py-3.5">
                    <dt className="font-mori text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">{link.label}</dt>
                    <dd className="text-right">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...hover('arrow')}
                        className="font-writer inline-flex items-center gap-1.5 text-base text-[#2D6DC4] underline underline-offset-4 hover:text-[#151515]"
                      >
                        <span>{displayUrl(link.url)}</span>
                        <span aria-hidden="true" className="text-xs">
                          ↗
                        </span>
                      </a>
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        </div>

        {p.metrics.length > 0 && (
          <div className="mt-14 grid grid-cols-2 divide-y divide-[#9BA1A5]/20 border-y border-[#9BA1A5]/25 md:grid-cols-4 md:divide-x md:divide-y-0">
            {p.metrics.map((metric) => (
              <div key={metric.label} className="px-4 py-6 md:px-6">
                <p className="font-writer text-3xl tabular-nums tracking-[-0.03em] text-[#2D6DC4] md:text-4xl">{metric.value}</p>
                <p className="font-mori mt-1.5 text-xs leading-relaxed text-[#151515]/70">{metric.label}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12">
          <ProjectExplainer slug={p.slug} />
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] space-y-16 px-6 pb-20 md:space-y-24 md:px-12 md:pb-28">
        <motion.div {...reveal} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.45 }}>
          <div className="mb-4 flex items-center justify-between">
            <span className={eyebrow}>[ 01 · PRODUCTION INTERFACE ]</span>
            <span className="font-mono-code text-[11px] text-[#2D6DC4]">SHIPPED TO PROD</span>
          </div>
          <BrowserFrame project={p} />
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          <motion.div
            {...reveal}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="rounded-xl border border-[#2D6DC4]/15 bg-[#F1EFED]/65 p-8 md:p-10"
          >
            <span className={eyebrow}>[ 02 · PROBLEM STATEMENT ]</span>
            <h2 className="font-writer mt-3 text-2xl tracking-[-0.02em] text-[#151515]">Where The System Broke Down</h2>
            <p className="font-writer-text mt-4 text-lg leading-[1.58] text-[#151515]/85">{p.problemStatement}</p>
          </motion.div>
          <motion.div
            {...reveal}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="rounded-xl border border-[#2D6DC4]/15 bg-[#2D6DC4] p-8 text-[#FEFCF4] md:p-10"
          >
            <span className="font-mori text-[11px] uppercase tracking-[0.08em] text-[#FEFCF4]/70">[ 03 · ENGINEERING APPROACH & OUTCOME ]</span>
            <h2 className="font-writer mt-3 text-2xl tracking-[-0.02em] text-[#FEFCF4]">How Engineering Solved It</h2>
            <p className="font-writer-text mt-4 text-lg leading-[1.58] text-[#FEFCF4]/95">{p.outcome}</p>
          </motion.div>
        </div>

        {p.personas.length > 0 && (
          <div>
            <SectionHeading label="[ 04 · USERS & STAKEHOLDERS ]" title="Who We Built For" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
              {p.personas.map((persona, i) => (
                <motion.div
                  key={persona.role}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="flex flex-col justify-between rounded-xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-7"
                >
                  <div>
                    <h3 className="font-writer text-2xl tracking-[-0.02em] text-[#2D6DC4]">{persona.role}</h3>
                    <p className="font-mono-code mt-1 text-[11px] text-[#9BA1A5]">{persona.context}</p>
                  </div>
                  <div className="mt-6 space-y-4 border-t border-[#9BA1A5]/20 pt-5">
                    <div>
                      <span className="font-mori-semibold text-[10px] uppercase tracking-[0.08em] text-[#2D6DC4]">CORE GOAL</span>
                      <p className="font-writer-text mt-1 text-sm leading-[1.55] text-[#151515]/85">{persona.need}</p>
                    </div>
                    <div>
                      <span className="font-mori-semibold text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">PAIN POINT</span>
                      <p className="font-writer-text mt-1 text-sm leading-[1.55] text-[#151515]/70">{persona.painPoint}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {p.insights.length > 0 && (
          <div>
            <SectionHeading label="[ 05 · DISCOVERY & TECHNICAL AUDIT ]" title="Findings to Engineering Action" />
            <div className="divide-y divide-[#9BA1A5]/25 border-y border-[#9BA1A5]/25">
              {p.insights.map((insight, i) => (
                <div key={insight.finding} className="grid grid-cols-1 gap-6 py-7 md:grid-cols-12 md:items-start md:gap-10">
                  <div className="md:col-span-1">
                    <span className="font-mono-code text-sm tabular-nums text-[#2D6DC4]">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="md:col-span-6">
                    <span className="font-mori text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">FINDING</span>
                    <p className="font-writer mt-1.5 text-xl leading-[1.4] text-[#151515]">{insight.finding}</p>
                  </div>
                  <div className="md:col-span-5">
                    <span className="font-mori text-[10px] uppercase tracking-[0.08em] text-[#2D6DC4]">ENGINEERING IMPLICATION</span>
                    <p className="font-writer-text mt-1.5 text-base leading-[1.55] text-[#151515]/80">{insight.implication}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {p.flow.length > 0 && (
          <div>
            <SectionHeading label="[ 06 · ARCHITECTURE & DATA FLOW ]" title="How A Request Moves" />
            <div className="mb-8">
              <ArchitectureDiagram title={p.title} techStack={p.techStack} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {p.flow.map((step, i) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.38, delay: i * 0.05 }}
                  className="relative rounded-xl border border-[#2D6DC4]/20 bg-[#F1EFED]/50 p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-xs tabular-nums text-[#2D6DC4]">STEP {String(i + 1).padStart(2, '0')}</span>
                    {i < p.flow.length - 1 && (
                      <span aria-hidden="true" className="font-mono-code hidden text-xs text-[#9BA1A5] lg:inline">
                        →
                      </span>
                    )}
                  </div>
                  <h3 className="font-writer mt-3 text-xl text-[#2D6DC4]">{step.title}</h3>
                  <p className="font-writer-text mt-2 text-sm leading-[1.55] text-[#151515]/80">{step.detail}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {p.decisions.length > 0 && (
          <div>
            <SectionHeading label="[ 07 · KEY TECHNICAL DECISIONS ]" title="Trade-Offs & Solutions" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
              {p.decisions.map((decision, i) => (
                <motion.div
                  key={decision.label + decision.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                  className="flex flex-col justify-between rounded-xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-7 md:p-8"
                >
                  <div>
                    <span className="font-mono-code text-[11px] tracking-[0.06em] text-[#9BA1A5]">{decision.label}</span>
                    <h3 className="font-writer mt-2.5 text-2xl tracking-[-0.02em] text-[#2D6DC4]">{decision.title}</h3>
                    <p className="font-writer-text mt-3 text-sm leading-[1.6] text-[#151515]/75">
                      <span className="font-mori-semibold text-[11px] uppercase tracking-[0.05em] text-[#9BA1A5]">Why: </span>
                      {decision.rationale}
                    </p>
                  </div>
                  <div className="mt-5 border-t border-[#9BA1A5]/20 pt-4">
                    <p className="font-writer-text text-base leading-[1.55] text-[#151515]/90">
                      <span className="font-mori-semibold text-[11px] uppercase tracking-[0.05em] text-[#2D6DC4]">Solution: </span>
                      {decision.solution}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          <motion.div
            {...reveal}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            className="overflow-hidden rounded-xl border border-[#2D6DC4]/15 bg-[#EFEFEF]"
          >
            <div className="aspect-[400/330] w-full">
              <ProjectArtwork cover={p.cover} theme={p.artTheme} variant="halftone" />
            </div>
            <div className="flex items-center justify-between border-t border-[#2D6DC4]/12 bg-[#FEFCF4] px-5 py-3">
              <span className="font-mori text-[11px] uppercase tracking-[0.06em] text-[#9BA1A5]">WIREFRAME / MONOCHROME STUDY</span>
              <span className="font-mono-code text-[11px] text-[#2D6DC4]">#2D6DC4</span>
            </div>
          </motion.div>
          <motion.div
            {...reveal}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="overflow-hidden rounded-xl border border-[#2D6DC4]/15 bg-[#F1EFED]"
          >
            <div className="aspect-[400/330] w-full">
              <ProjectArtwork cover={p.cover} theme={p.artTheme} variant="color" />
            </div>
            <div className="flex items-center justify-between border-t border-[#2D6DC4]/12 bg-[#FEFCF4] px-5 py-3">
              <span className="font-mori text-[11px] uppercase tracking-[0.06em] text-[#9BA1A5]">SHIPPED UI</span>
              <span className="font-mono-code text-[11px] text-[#2D6DC4]">{p.year}</span>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 gap-8 rounded-xl border border-[#9BA1A5]/25 bg-[#F1EFED]/50 p-7 md:grid-cols-12 md:p-10">
          <div className="md:col-span-7">
            {p.palette.length > 0 && (
              <>
                <span className={eyebrow}>[ DESIGN SYSTEM · COLOR TOKENS ]</span>
                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {p.palette.map((swatch) => (
                    <div key={swatch.hex + swatch.name} className="space-y-2">
                      <div className="h-16 w-full rounded-lg border border-[#151515]/10" style={{ backgroundColor: swatch.hex }} />
                      <div>
                        <p className="font-mori text-xs text-[#151515]">{swatch.name}</p>
                        <p className="font-mono-code text-[11px] text-[#9BA1A5]">{swatch.hex}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            {p.reflection && (
              <div className={p.palette.length > 0 ? 'mt-8 border-t border-[#9BA1A5]/25 pt-6' : ''}>
                <span className={eyebrow}>[ ENGINEER&apos;S REFLECTION ]</span>
                <p className="font-writer-text mt-2.5 text-lg italic leading-[1.55] text-[#2D6DC4]">“{p.reflection}”</p>
              </div>
            )}
          </div>
          <div className="md:col-span-5">
            <span className={eyebrow}>[ DELIVERABLES ]</span>
            <ul className="mt-4 divide-y divide-[#9BA1A5]/20 border-t border-[#9BA1A5]/20">
              {p.deliverables.map((item) => (
                <li key={item} className="font-writer py-2.5 text-base text-[#2D6DC4]">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {more.length > 0 && (
        <section className="mx-auto max-w-[1160px] px-6 pb-24 md:px-12">
          <h2 className="font-writer-text mb-10 text-center text-4xl tracking-[-0.04em] text-[#2D6DC4] md:text-5xl">More Case Studies</h2>
          <div className="divide-y divide-[#9BA1A5]/20 border-y border-[#9BA1A5]/20">
            {more.map((item) => (
              <div key={item.slug} className="relative">
                <Link
                  href={`/projects/${item.slug}`}
                  onMouseEnter={() => {
                    setPreview(item.slug)
                    setVariant('view')
                  }}
                  onMouseLeave={() => {
                    setPreview(null)
                    setVariant('default')
                  }}
                  className="group flex w-full items-center justify-between gap-4 px-3 py-6 text-left transition-colors hover:bg-[#F1EFED]/50"
                >
                  <span className="font-mori text-xs uppercase tracking-[0.06em] text-[#9BA1A5] transition-colors group-hover:text-[#151515]">
                    {item.category}
                  </span>
                  <span className="font-writer-text text-2xl tracking-[-0.03em] text-[#2D6DC4] transition-transform duration-200 group-hover:-translate-x-2 sm:text-3xl">
                    {item.title}
                  </span>
                </Link>
                <AnimatePresence>
                  {preview === item.slug && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.92, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.92, y: 8 }}
                      transition={{ duration: 0.16 }}
                      className="pointer-events-none absolute left-1/2 top-1/2 z-30 hidden -translate-x-1/2 -translate-y-1/2 md:block"
                    >
                      <div className="h-36 w-36 overflow-hidden rounded-xl border border-white/60 bg-[#F1EFED] shadow-2xl">
                        <ProjectArtwork cover={item.cover} theme={item.artTheme} variant="color" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
