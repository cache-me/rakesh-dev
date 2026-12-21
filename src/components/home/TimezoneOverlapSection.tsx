'use client'

import { useState } from 'react'

import { cn } from '@/lib/utils'

interface Region {
  id: string
  label: string
  offset: number // UTC offset (hours)
  workStart: number // local
  workEnd: number // local
}

const REGIONS: Region[] = [
  { id: 'pt', label: 'US Pacific (PT)', offset: -8, workStart: 9, workEnd: 17 },
  { id: 'et', label: 'US Eastern (ET)', offset: -5, workStart: 9, workEnd: 17 },
  { id: 'london', label: 'London (UK)', offset: 1, workStart: 9, workEnd: 17 },
  { id: 'berlin', label: 'Berlin (CET)', offset: 2, workStart: 9, workEnd: 17 },
]

const IST_OFFSET = 5.5
const IST_WORK = { start: 10, end: 19 } // 10 AM – 7 PM IST
const SLOTS = 48 // 30-min slots over 24h, displayed in IST

function slotToIstHour(slot: number) {
  return slot / 2
}

function isIstWorkSlot(slot: number) {
  const h = slotToIstHour(slot)
  return h >= IST_WORK.start && h < IST_WORK.end
}

function isRegionWorkSlot(slot: number, region: Region) {
  const istHour = slotToIstHour(slot)
  const localHour = (istHour - IST_OFFSET + region.offset + 24) % 24
  return localHour >= region.workStart && localHour < region.workEnd
}

export function TimezoneOverlapSection() {
  const [regionId, setRegionId] = useState('et')
  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[1]

  const overlapSlots = Array.from({ length: SLOTS }, (_, i) => i).filter(
    (i) => isIstWorkSlot(i) && isRegionWorkSlot(i, region),
  )
  const overlapHours = overlapSlots.length / 2

  return (
    <section id="tz-overlap" className="relative z-30 mx-auto w-full scroll-mt-24 bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="border-b border-[#9BA1A5]/25 pb-5">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
            [ REMOTE-READY · LIVE OVERLAP CALCULATOR ]
          </span>
          <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
            Timezone Overlap
          </h2>
          <p className="font-mori mt-2 max-w-2xl text-sm text-[#151515]/75">
            My working day (10 AM – 7 PM IST) against your team&apos;s day — pick a region to see the overlap.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[#9BA1A5]/25 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRegionId(r.id)}
                className={cn(
                  'font-mono-code cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] transition-colors',
                  regionId === r.id
                    ? 'border-[#2D6DC4] bg-[#2D6DC4] text-white'
                    : 'border-[#2D6DC4]/30 text-[#2D6DC4] hover:bg-[#2D6DC4]/10',
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {[
              { label: 'Rakesh · IST (UTC+5:30)', test: isIstWorkSlot, activeClass: 'bg-[#2D6DC4]' },
              { label: `Team · ${region.label}`, test: (s: number) => isRegionWorkSlot(s, region), activeClass: 'bg-[#FAD13B]' },
              {
                label: 'Overlap (live together)',
                test: (s: number) => isIstWorkSlot(s) && isRegionWorkSlot(s, region),
                activeClass: 'bg-emerald-500',
              },
            ].map((row) => (
              <div key={row.label}>
                <div className="grid grid-cols-48 gap-[2px]">
                  {Array.from({ length: SLOTS }).map((_, i) => (
                    <span
                      key={i}
                      title={`${row.label}: ${String(Math.floor(slotToIstHour(i))).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'} IST`}
                      className={cn('h-7 rounded-[3px] transition-colors sm:h-8', row.test(i) ? row.activeClass : 'bg-[#F1EFED]')}
                    />
                  ))}
                </div>
                <p className="font-mono-code mt-1.5 text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">{row.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#9BA1A5]/20 pt-4">
            <p className="font-mori text-sm text-[#151515]/85">
              <strong className="font-writer text-2xl text-[#2D6DC4]">{overlapHours} hrs</strong> of live overlap with{' '}
              {region.label} work hours — plenty for standups, pairing and reviews.
            </p>
            <p className="font-mono-code text-[10px] text-[#9BA1A5]">Timeline in IST · approx. (DST not considered)</p>
          </div>
        </div>
      </div>
    </section>
  )
}
