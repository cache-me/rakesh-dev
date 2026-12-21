'use client'

import { motion, useMotionValue, useSpring } from 'motion/react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { useCursor } from '@/components/site/cursor-context'
import { WorkSpread } from '@/components/work/WorkSpread'
import type { Profile, Project } from '@/lib/content/types'
import { cn } from '@/lib/utils'
import { CodingProfilesSection } from './CodingProfilesSection'
import { FluidBackground } from './FluidBackground'
import { GitHubActivitySection } from './GitHubActivitySection'
import { GuestbookSection } from './GuestbookSection'
import { HeroStamp, RetroTv, Slash } from './HeroArt'
import { JdMatchSection } from './JdMatchSection'
import { JdResumeSection } from './JdResumeSection'
import { RecruiterSnapshotSection } from './RecruiterSnapshotSection'
import { SharePackSection } from './SharePackSection'
import { SkillsMatrixSection } from './SkillsMatrixSection'
import { TestimonialsSection } from './TestimonialsSection'
import { TimezoneOverlapSection } from './TimezoneOverlapSection'
import { VideoIntroSection } from './VideoIntroSection'

const ease = [0.16, 1, 0.3, 1] as const
const MotionLink = motion.create(Link)

export function HomePage({ profile, projects }: { profile: Profile; projects: Project[] }) {
  const { setVariant, hover } = useCursor()
  const [active, setActive] = useState(0)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const tvX = useSpring(mouseX, { stiffness: 120, damping: 24 })
  const tvY = useSpring(mouseY, { stiffness: 120, damping: 24 })
  const stampX = useSpring(mouseX, { stiffness: 140, damping: 20 })
  const stampY = useSpring(mouseY, { stiffness: 140, damping: 20 })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onMove = (event: MouseEvent) => {
      mouseX.set((event.clientX / window.innerWidth - 0.5) * 14)
      mouseY.set((event.clientY / window.innerHeight - 0.5) * 12)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [mouseX, mouseY])

  const pillars = profile.pillars
  const bio = pillars[active]?.bio || profile.bio

  const pillarButton = (index: number) => {
    const pillar = pillars[index]
    if (!pillar) return null
    return (
      <button
        type="button"
        onClick={() => setActive(index)}
        onMouseEnter={() => {
          setActive(index)
          setVariant('small')
        }}
        onMouseLeave={() => setVariant('default')}
        className={cn(
          'inline-flex cursor-pointer items-baseline gap-1 transition-opacity duration-200',
          active === index ? 'opacity-100' : 'opacity-65 hover:opacity-100',
        )}
      >
        <span className="font-writer text-[10px] tracking-[-0.04em] text-[#2D6DC4] md:text-[11px]">{pillar.code}</span>
        <span className="font-writer text-3xl leading-[1.05] tracking-[-0.04em] text-[#2D6DC4] sm:text-4xl md:text-[46px]">
          {pillar.label}
        </span>
      </button>
    )
  }

  const [availLine1, ...availRest] = profile.availabilityText.split(' ')

  return (
    <main className="relative min-h-screen w-full bg-[#FEFCF4] text-[#2D6DC4]">
      <section className="relative z-10 mx-auto flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#FEFCF4] px-6 pb-10 pt-24 md:px-12 md:pb-12 md:pt-28 lg:sticky lg:top-0">
        <FluidBackground activeIndex={active} />
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center">
          <div className="relative flex items-start justify-center">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
              className="font-writer text-center text-[clamp(3.1rem,9.8vw,9.4rem)] leading-[0.95] tracking-[-0.04em] text-[#2D6DC4]"
            >
              {profile.headlineTop}
            </motion.h1>
            {profile.availabilityActive && (
              <MotionLink
                href="/work-with-me"
                {...hover('work')}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.14 }}
                whileHover={{ scale: 1.07, rotate: -4 }}
                style={{ x: stampX, y: stampY }}
                aria-label={`${profile.availabilityText} — Work with me`}
                className="relative -mt-2 ml-1 flex shrink-0 flex-col items-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D6DC4] sm:ml-2"
              >
                <HeroStamp />
                <span className="font-writer -mt-1 translate-x-2 whitespace-nowrap text-left text-[11px] leading-[1.05] tracking-[-0.03em] text-[#2D6DC4] sm:-mt-2 sm:translate-x-5 sm:text-[13px] md:text-[15px]">
                  {availLine1}
                  <br />
                  {availRest.join(' ')}
                </span>
              </MotionLink>
            )}
          </div>

          <div className="mt-2 flex w-full max-w-[1040px] flex-col-reverse items-center justify-center gap-6 sm:mt-1 sm:flex-row sm:items-start sm:gap-10 md:gap-14">
            <motion.p
              key={active}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="font-writer max-w-[205px] shrink-0 pt-1 text-center text-[14px] leading-[1.18] tracking-[-0.02em] text-[#2D6DC4] sm:pt-6 sm:text-right md:pt-9 md:text-[15px]"
            >
              {bio}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease }}
              className="font-writer text-[clamp(3.1rem,9.8vw,9.4rem)] leading-[0.9] tracking-[-0.04em] text-[#2D6DC4]"
            >
              {profile.headlineBottom}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6 md:mt-12 md:gap-8"
          >
            <div className="flex items-center gap-4 md:gap-6">
              {pillarButton(0)}
              <Slash />
            </div>
            <motion.div
              style={{ x: tvX, y: tvY }}
              className="aspect-[1.57/1] w-[240px] shrink-0 overflow-visible sm:w-[300px] md:w-[360px]"
            >
              <RetroTv video={profile.heroVideo} image={profile.backdrop} label={pillars[active]?.label ?? ''} />
            </motion.div>
            <div className="flex items-center gap-3 md:gap-4">
              {pillarButton(1)}
              <Slash />
              {pillarButton(2)}
            </div>
          </motion.div>
        </div>
      </section>

      <WorkSpread projects={projects} backdrop={profile.backdrop} />

      <JdMatchSection />
      <JdResumeSection />
      <SkillsMatrixSection projects={projects} />
      <GitHubActivitySection />
      <TestimonialsSection />
      <GuestbookSection />
      <RecruiterSnapshotSection />
      <VideoIntroSection />
      <CodingProfilesSection />
      <SharePackSection profile={profile} projects={projects} />
      <TimezoneOverlapSection />

      <section className="relative z-30 mx-auto w-full bg-[#FEFCF4] px-6 pb-16 pt-28 text-center md:pb-20 md:pt-36">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease }}
          className="font-writer-book mx-auto max-w-xl text-balance text-xl leading-[1.35] tracking-[-0.04em] text-[#2D6DC4] sm:text-2xl md:text-[28px]"
        >
          {profile.statement}
        </motion.h2>
        <div className="mt-7 flex justify-center">
          <Link
            href="/work-with-me"
            {...hover('arrow')}
            className="font-mori-semibold group inline-flex items-center gap-2 rounded-sm bg-[#FAD13B] px-5 py-2.5 text-[11px] uppercase tracking-[0.06em] text-[#151515] shadow-xs transition-transform duration-200 hover:scale-[1.03]"
          >
            <span>GET TALKING</span>
            <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
      </section>
    </main>
  )
}
