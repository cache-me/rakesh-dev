'use client'

import { motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { PhotoView } from '@/components/media/SceneArt'
import { useCursor } from '@/components/site/cursor-context'
import { WorkSpread } from '@/components/work/WorkSpread'
import type { About, Profile, Project } from '@/lib/content/types'
import { cn } from '@/lib/utils'
import { BollywoodPlayer } from './BollywoodPlayer'
import { Envelope } from './Envelope'

const POLAROID_ROTATE = [-6, 2, 7]
const STACK_ROTATE = [-6, 5, -3, 7, -8, 4]
const TRACK_LENGTH = 178

function formatTrack(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${rest < 10 ? '0' : ''}${rest}`
}

function zoneTime(timeZone: string) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(
      new Date(),
    )
    return `${parts.find((p) => p.type === 'hour')?.value ?? '04'}.${parts.find((p) => p.type === 'minute')?.value ?? '30'}`
  } catch {
    return '4.30'
  }
}

export function AboutPage({ about, profile, projects }: { about: About; profile: Profile; projects: Project[] }) {
  const { setVariant } = useCursor()
  const [activeRole, setActiveRole] = useState(Math.min(1, about.roles.length - 1))
  const [checklist, setChecklist] = useState(about.checklist)
  const [shipMode, setShipMode] = useState(false)
  const [stack, setStack] = useState(about.stack)
  const [ritual, setRitual] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(70)
  const [clock, setClock] = useState({ local: '4.30', live: false })

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setPosition((value) => (value >= TRACK_LENGTH ? 0 : value + 1)), 1000)
    return () => clearInterval(timer)
  }, [playing])

  useEffect(() => {
    if (!clock.live) return
    const tick = () => setClock({ local: zoneTime('Asia/Kolkata'), live: true })
    tick()
    const timer = setInterval(tick, 15000)
    return () => clearInterval(timer)
  }, [clock.live])

  const toggleTask = (index: number) =>
    setChecklist((items) => items.map((item, i) => (i === index ? { ...item, done: !item.done } : item)))
  const shuffle = () =>
    setStack((items) => {
      const [first, ...rest] = items
      return [...rest, first]
    })

  const digits = about.counterValue.padStart(3, '0').slice(0, 3).split('')
  const secondStat = about.stats[1]

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] pt-28 text-[#2D6DC4] md:pt-36">
      <section className="mx-auto max-w-[1440px] px-6 pb-20 md:px-12 md:pb-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-3 lg:col-span-5">
            <p className="font-mori mb-2 text-xs uppercase tracking-[0.08em] text-[#9BA1A5]">About {profile.name}</p>
            {about.roles.map((role, index) => (
              <button
                key={role.title}
                type="button"
                onClick={() => setActiveRole(index)}
                onMouseEnter={() => {
                  setActiveRole(index)
                  setVariant('small')
                }}
                onMouseLeave={() => setVariant('default')}
                className={cn(
                  'group cursor-pointer text-left transition-all duration-200',
                  activeRole === index ? 'translate-x-2 text-[#2D6DC4]' : 'text-[#2D6DC4]/40 hover:text-[#2D6DC4]/80',
                )}
              >
                <span className="font-writer block text-4xl leading-[1.08] tracking-[-0.04em] sm:text-5xl md:text-6xl">{role.title}</span>
                <span className="font-handwriting mt-1 block text-xl text-[#9BA1A5] group-hover:text-[#2D6DC4]">{role.caption}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center lg:col-span-7">
            <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
              {about.roles.map((role, index) => {
                const active = activeRole === index
                return (
                  <motion.button
                    key={role.title}
                    type="button"
                    onClick={() => setActiveRole(index)}
                    onMouseEnter={() => setActiveRole(index)}
                    animate={{ rotate: active ? 0 : POLAROID_ROTATE[index % 3], scale: active ? 1.04 : 0.96, y: active ? -8 : 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className={cn(
                      'relative flex cursor-pointer flex-col rounded-sm border bg-white p-3 pb-6 text-left shadow-[0_12px_32px_rgba(21,21,21,0.1)]',
                      active ? 'z-20 border-[#2D6DC4]/40' : 'z-10 border-[#9BA1A5]/20 opacity-85 hover:opacity-100',
                    )}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F1EFED]">
                      <PhotoView photo={role.photo} className="h-full w-full" />
                      <span
                        aria-hidden="true"
                        className="font-mono-code pointer-events-none absolute right-2 top-2 rounded border border-[#2D6DC4]/30 bg-[#FEFCF4]/95 px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#2D6DC4] shadow-xs"
                      >
                        {role.badge}
                      </span>
                    </div>
                    <p className="font-handwriting mt-4 text-center text-lg text-[#151515]">{role.photo.caption}</p>
                  </motion.button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-10 border-y border-[#9BA1A5]/25 py-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
              [ {profile.role} · {about.stats[0]?.value ?? ''} YEARS ]
            </p>
            <p className="font-writer-text mt-3 text-lg leading-[1.55] text-[#2D6DC4] md:text-xl">{about.story}</p>
          </div>
          <div className="grid grid-cols-2 divide-y divide-[#9BA1A5]/20 rounded-xl border border-[#9BA1A5]/20 lg:col-span-6">
            {about.stats.map((stat) => (
              <div key={stat.label} className="p-5 sm:p-6">
                <p className="font-writer text-2xl tabular-nums tracking-[-0.03em] text-[#2D6DC4] sm:text-3xl">{stat.value}</p>
                <p className="font-mori mt-1 text-xs text-[#151515]/75">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-12 md:px-12 md:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#9BA1A5]/20 pb-6">
          <div>
            <p className="font-mori text-xs uppercase tracking-[0.08em] text-[#9BA1A5]">Life outside the IDE</p>
            <h2 className="font-writer mt-1 text-4xl tracking-[-0.04em] text-[#2D6DC4] md:text-5xl">Slice of my life</h2>
          </div>
          <span aria-hidden="true" className="font-mono-code text-2xl text-[#2D6DC4] opacity-85">
            {'{ ☕ }'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/60 p-6 md:col-span-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-handwriting text-xl text-[#2D6DC4]">Current streak</span>
                <button
                  type="button"
                  onClick={() => setClock((value) => ({ ...value, live: !value.live }))}
                  className="font-mori cursor-pointer text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5] hover:text-[#2D6DC4]"
                >
                  {clock.live ? 'Live clock' : 'Streak snapshot'}
                </button>
              </div>
              <div className="mt-5 flex items-baseline gap-2">
                {digits.map((digit, index) => (
                  <span
                    key={index}
                    className="font-mono-code inline-flex h-14 w-11 items-center justify-center rounded-lg border border-[#9BA1A5]/20 bg-[#FEFCF4] text-2xl font-medium tabular-nums text-[#2D6DC4] shadow-xs"
                  >
                    {digit}
                  </span>
                ))}
                <span className="font-writer ml-2 text-xl text-[#2D6DC4]">{about.counterLabel}</span>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#9BA1A5]/20 pt-5">
              <div>
                <p className="font-mono-code text-2xl tabular-nums text-[#151515]">{clock.local}</p>
                <p className="font-mori mt-0.5 text-xs text-[#2D6DC4]">
                  IST <span className="text-[#9BA1A5]">· India</span>
                </p>
              </div>
              {secondStat && (
                <div>
                  <p className="font-mono-code text-2xl tabular-nums text-[#151515]">{secondStat.value}</p>
                  <p className="font-mori mt-0.5 text-xs text-[#2D6DC4]">{secondStat.label}</p>
                </div>
              )}
            </div>
          </div>

          <BollywoodPlayer />

          <div className="flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 md:col-span-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mori text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">Daily Rituals</span>
                <span className="font-mono-code text-xs tabular-nums text-[#2D6DC4]">
                  {ritual + 1} / {about.rituals.length}
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {about.rituals.map((text, index) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => setRitual(index)}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors',
                      index === ritual ? 'bg-[#FAD13B]/35 text-[#151515]' : 'text-[#2D6DC4]/80 hover:bg-[#F1EFED]',
                    )}
                  >
                    <span className="font-writer text-lg leading-snug">{text}</span>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRitual((value) => (value + 1) % about.rituals.length)}
              className="font-mori-semibold mt-5 w-full cursor-pointer rounded-lg bg-[#2D6DC4] py-2.5 text-xs uppercase tracking-[0.08em] text-[#FEFCF4] transition-colors hover:bg-[#151515]"
            >
              Lesssgo
            </button>
          </div>

          <div className="rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/60 p-6 md:col-span-5">
            <div className="flex items-center justify-between border-b border-[#9BA1A5]/20 pb-3">
              <div>
                <p className="font-mori text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">{shipMode ? 'SHIP MODE' : 'DESK & TRAIL'}</p>
                <h3 className="font-writer text-2xl text-[#2D6DC4]">Weekly Checklist</h3>
              </div>
              <button
                type="button"
                onClick={() => setShipMode((value) => !value)}
                className="font-handwriting cursor-pointer text-lg text-[#2D6DC4] underline underline-offset-4"
              >
                {shipMode ? 'Back to the desk' : 'Enter ship mode'}
              </button>
            </div>
            <ul className="mt-4 space-y-2.5">
              {checklist.map((item, index) => (
                <li key={item.label}>
                  <button type="button" onClick={() => toggleTask(index)} className="group flex w-full cursor-pointer items-center gap-3 py-1 text-left">
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs transition-colors',
                        item.done ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]' : 'border-[#9BA1A5] bg-white group-hover:border-[#2D6DC4]',
                      )}
                    >
                      {item.done ? '✓' : ''}
                    </span>
                    <span className={cn('font-writer text-lg transition-colors', item.done ? 'text-[#9BA1A5] line-through' : 'text-[#151515]')}>
                      {item.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 md:col-span-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mori text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">PHOTO LOG</p>
                <h3 className="font-writer text-2xl text-[#2D6DC4]">Desk & Trails</h3>
              </div>
              <button type="button" onClick={shuffle} className="font-mori cursor-pointer text-xs text-[#2D6DC4] hover:underline">
                Shuffle →
              </button>
            </div>
            <div className="relative my-6 flex h-56 w-full items-center justify-center">
              {stack.map((photo, index) => {
                const offset = index * 4
                return (
                  <motion.button
                    key={`${photo.caption}-${photo.scene}`}
                    type="button"
                    onClick={shuffle}
                    style={{ zIndex: stack.length - index }}
                    animate={{
                      rotate: index === 0 ? 0 : STACK_ROTATE[index % STACK_ROTATE.length],
                      x: offset,
                      y: offset * 0.6,
                      scale: 1 - index * 0.03,
                    }}
                    transition={{ duration: 0.25 }}
                    aria-label={photo.caption}
                    className="absolute h-48 w-44 cursor-pointer overflow-hidden rounded-xl border-4 border-white bg-[#F1EFED] shadow-md"
                  >
                    <PhotoView photo={photo} className="h-full w-full" />
                  </motion.button>
                )
              })}
            </div>
            <p className="font-handwriting text-center text-base text-[#9BA1A5]">Click the stack to flip through memories</p>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/60 p-6 md:col-span-3">
            <div>
              <p className="font-mori text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">{profile.name}</p>
              <p className="font-writer mt-2 text-lg leading-snug text-[#2D6DC4]">Off-screen log — trails, tides and long walks without Wi-Fi</p>
            </div>
            <div className="my-5 grid grid-cols-3 gap-2">
              {about.snapshots.map((photo, index) => (
                <PhotoView key={index} photo={photo} className="aspect-square w-full rounded-lg" />
              ))}
            </div>
            <div className="font-mono-code flex items-center justify-between border-t border-[#9BA1A5]/20 pt-3 text-sm tabular-nums text-[#2D6DC4]">
              {about.stats.slice(0, 3).map((stat) => (
                <span key={stat.label}>{stat.value}</span>
              ))}
            </div>
          </div>
        </div>

        <Envelope photos={about.envelopePhotos} title={about.envelopeTitle} />
      </section>

      <WorkSpread projects={projects} backdrop={profile.backdrop} />
    </main>
  )
}
