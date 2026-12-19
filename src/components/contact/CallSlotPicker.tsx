'use client'

import { useMemo, useState } from 'react'

import { cn } from '@/lib/utils'

const SLOTS = ['10:30 AM IST', '12:00 PM IST', '03:00 PM IST', '05:30 PM IST', '07:00 PM IST']

function getNextWeekdays(count = 5): { label: string; iso: string }[] {
  const out: { label: string; iso: string }[] = []
  const d = new Date()
  while (out.length < count) {
    d.setDate(d.getDate() + 1)
    const day = d.getDay()
    if (day !== 0 && day !== 6) {
      out.push({
        iso: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }),
      })
    }
  }
  return out
}

function downloadIcs(dateIso: string, slot: string, name: string) {
  const cleanDate = dateIso.replace(/-/g, '')
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rakesh Swain Portfolio//Call Booking//EN',
    'BEGIN:VEVENT',
    `SUMMARY:15-Min Intro Call — Rakesh Swain & ${name}`,
    `DTSTART:${cleanDate}T090000Z`,
    `DTEND:${cleanDate}T091500Z`,
    `DESCRIPTION:Booked slot: ${slot} via Rakesh Swain Portfolio`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `rakesh-swain-call-${dateIso}.ics`
  a.click()
  URL.revokeObjectURL(url)
}

export function CallSlotPicker() {
  const days = useMemo(() => getNextWeekdays(5), [])
  const [selectedDay, setSelectedDay] = useState(days[0]?.iso ?? '')
  const [selectedSlot, setSelectedSlot] = useState(SLOTS[0])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState('15-min Intro / Hiring Call')
  const [saving, setSaving] = useState(false)
  const [booked, setBooked] = useState(false)
  const [error, setError] = useState('')

  const book = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.includes('@')) {
      setError('Please enter your name and valid email.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, email, date: selectedDay, slot: selectedSlot, topic }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) {
        setError(data.error || 'Could not book slot.')
      } else {
        setBooked(true)
      }
    } catch {
      setError('Network error while booking.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-12 rounded-2xl border border-[#2D6DC4]/25 bg-[#151515] p-6 text-[#FEFCF4] md:p-8">
      <span className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#FAD13B]">
        [ INSTANT SCHEDULER · NO THIRD-PARTY LOGIN ]
      </span>
      <h2 className="font-writer mt-1 text-2xl text-[#FEFCF4] md:text-3xl">Book a 15-Min Intro Call</h2>
      <p className="font-mori mt-1 text-xs text-[#9BA1A5]">
        Pick a weekday slot below — saved directly to Postgres with an instant `.ics` calendar invite.
      </p>

      {booked ? (
        <div className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5">
          <p className="font-mori-semibold text-sm text-emerald-300">
            ✓ Call booked for {selectedDay} at {selectedSlot}
          </p>
          <p className="font-mori mt-1 text-xs text-[#FEFCF4]/80">
            We’ve logged your slot for {name} ({email}). Download the calendar invite below:
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => downloadIcs(selectedDay, selectedSlot, name)}
              className="font-mori-semibold cursor-pointer rounded-lg bg-[#FAD13B] px-4 py-2 text-xs uppercase tracking-[0.06em] text-[#151515]"
            >
              Download .ics Calendar Invite ↓
            </button>
            <button
              type="button"
              onClick={() => setBooked(false)}
              className="font-mono-code cursor-pointer rounded-lg border border-white/20 px-4 py-2 text-xs text-[#FEFCF4]/80 hover:border-[#FAD13B]"
            >
              Book another slot
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void book(e)} className="mt-6 space-y-4">
          <div>
            <p className="font-mono-code mb-2 text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">1. SELECT DAY</p>
            <div className="flex flex-wrap gap-2">
              {days.map((d) => (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedDay(d.iso)}
                  className={cn(
                    'font-mono-code cursor-pointer rounded-lg border px-3 py-1.5 text-xs transition-colors',
                    selectedDay === d.iso
                      ? 'border-[#FAD13B] bg-[#FAD13B] text-[#151515]'
                      : 'border-white/15 bg-white/5 text-[#FEFCF4]/85 hover:border-[#FAD13B]',
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono-code mb-2 text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">2. SELECT TIME (IST)</p>
            <div className="flex flex-wrap gap-2">
              {SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={cn(
                    'font-mono-code cursor-pointer rounded-lg border px-3 py-1.5 text-xs transition-colors',
                    selectedSlot === slot
                      ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]'
                      : 'border-white/15 bg-white/5 text-[#FEFCF4]/85 hover:border-[#2D6DC4]',
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name *"
              className="font-mori rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[#FEFCF4] outline-none placeholder:text-[#9BA1A5] focus:border-[#FAD13B]"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email *"
              className="font-mori rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[#FEFCF4] outline-none placeholder:text-[#9BA1A5] focus:border-[#FAD13B]"
            />
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic"
              className="font-mori rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[#FEFCF4] outline-none placeholder:text-[#9BA1A5] focus:border-[#FAD13B]"
            />
          </div>

          {error && <p className="font-mono-code text-xs text-[#FAD13B]">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="font-mori-semibold cursor-pointer rounded-xl bg-[#FAD13B] px-6 py-3 text-xs uppercase tracking-[0.08em] text-[#151515] transition-transform hover:scale-[1.01] disabled:opacity-60"
          >
            {saving ? 'Booking…' : `Confirm ${selectedDay} · ${selectedSlot} →`}
          </button>
        </form>
      )}
    </div>
  )
}
