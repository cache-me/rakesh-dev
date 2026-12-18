'use client'

import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { useCursor } from '@/components/site/cursor-context'
import type { Img, Project } from '@/lib/content/types'
import { StampCard } from './StampCard'

function CloudSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute left-[6%] top-[9%] h-28 w-[460px] rounded-full bg-white/55 blur-2xl" />
      <div className="absolute right-[8%] top-[18%] h-24 w-[380px] rounded-full bg-white/50 blur-2xl" />
      <div className="absolute left-[30%] top-[30%] h-16 w-[300px] rounded-full bg-white/35 blur-2xl" />
      <div className="absolute bottom-[14%] right-[22%] h-20 w-[340px] rounded-full bg-white/45 blur-2xl" />
      <div className="absolute bottom-[8%] left-[10%] h-24 w-[420px] rounded-full bg-white/50 blur-3xl" />
    </div>
  )
}

function SpreadCard({
  project,
  spreadIndex,
  zIndex,
  progress,
  stepPx,
}: {
  project: Project
  spreadIndex: number
  zIndex: number
  progress: MotionValue<number>
  stepPx: number
}) {
  const { setVariant } = useCursor()
  const [hovered, setHovered] = useState(false)
  const x = useTransform(progress, [0.12, 0.72], [spreadIndex * 34, spreadIndex * stepPx])

  return (
    <motion.div
      style={{ x, zIndex: hovered ? 50 : zIndex }}
      className="absolute left-1/2 top-1/2 aspect-[900/1120] w-[clamp(164px,16.8vw,252px)] -translate-x-1/2 -translate-y-1/2"
    >
      <Link
        href={`/projects/${project.slug}`}
        onMouseEnter={() => {
          setHovered(true)
          setVariant('view')
        }}
        onMouseLeave={() => {
          setHovered(false)
          setVariant('default')
        }}
        aria-label={`View ${project.title} case study`}
        className="relative block h-full w-full transition-transform duration-200 hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D6DC4]"
      >
        <StampCard project={project} hovered={hovered} />
      </Link>
    </motion.div>
  )
}

export function WorkSpread({ projects, backdrop }: { projects: Project[]; backdrop: Img | null }) {
  const ref = useRef<HTMLDivElement>(null)
  const [stepPx, setStepPx] = useState(266)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const spread = projects.slice(0, 5)
  const center = (spread.length - 1) / 2

  useEffect(() => {
    const measure = () => {
      const width = window.innerWidth
      const card = Math.min(252, Math.max(164, width * 0.168))
      const gap = Math.min(26, Math.max(14, width * 0.018))
      setStepPx(card + gap)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.01, 1.07])
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-2%'])

  return (
    <section id="images" className="relative z-20 w-full scroll-mt-0">
      <div ref={ref} className="relative hidden h-[240vh] lg:block">
        <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#83B6DF] via-[#CFE2F0] to-[#F7EBD8]">
          {backdrop ? (
            <motion.img
              src={backdrop.url}
              alt={backdrop.alt || 'Sky backdrop'}
              style={{ scale, y }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top will-change-transform"
            />
          ) : (
            <motion.div style={{ scale, y }} className="absolute inset-0 will-change-transform">
              <CloudSky />
            </motion.div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#5A92CC]/18 via-[#6CA2D6]/10 to-[#FEFCF4]/15"
          />
          <div className="relative z-10 h-[340px] w-full">
            {spread.map((project, index) => {
              const offset = index - center
              return (
                <SpreadCard
                  key={project.id}
                  project={project}
                  spreadIndex={offset}
                  zIndex={30 - Math.round(Math.abs(offset)) * 10}
                  progress={scrollYProgress}
                  stepPx={stepPx}
                />
              )
            })}
          </div>
        </div>
      </div>

      <div className="relative block overflow-hidden bg-gradient-to-b from-[#83B6DF] via-[#CFE2F0] to-[#F7EBD8] px-6 py-16 lg:hidden">
        {backdrop ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={backdrop.url}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
          />
        ) : (
          <CloudSky />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#5A92CC]/16 via-transparent to-[#FEFCF4]/15"
        />
        <div className="relative z-10 mx-auto grid max-w-2xl grid-cols-2 gap-5 sm:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.slug}`}
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId(null)}
              aria-label={`View ${project.title} case study`}
              className="group relative aspect-[900/1120] w-full transition-transform duration-300 hover:scale-[1.03]"
            >
              <StampCard project={project} hovered={hoveredId === project.id} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
