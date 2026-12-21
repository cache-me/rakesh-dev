'use client'

import { useEffect, useState } from 'react'

import type { GuestbookEntry } from '@/app/api/guestbook/route'
import { cn } from '@/lib/utils'

const EMOJIS = ['🚀', '⚡', '✨', '🔥', '👏', '💡']

export function GuestbookSection() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([])
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [message, setMessage] = useState('')
  const [emoji, setEmoji] = useState('🚀')
  const [submitting, setSubmitting] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    fetch('/api/guestbook')
      .then((r) => r.json())
      .then((d: { entries?: GuestbookEntry[] }) => {
        if (d.entries) setEntries(d.entries)
      })
      .catch(() => {})
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !message.trim()) {
      setNote('Please add your name and a short message.')
      return
    }
    setSubmitting(true)
    setNote('')
    try {
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, role, message, emoji }),
      })
      const data = (await res.json()) as { entry?: GuestbookEntry; error?: string }
      if (!res.ok || !data.entry) {
        setNote(data.error || 'Could not post note.')
      } else {
        setEntries((prev) => [data.entry!, ...prev])
        setName('')
        setRole('')
        setMessage('')
        setNote('Thanks! Your note is live on the wall.')
      }
    } catch {
      setNote('Network error while posting.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="guestbook" className="relative z-30 mx-auto w-full scroll-mt-24 bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="border-b border-[#9BA1A5]/25 pb-5">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
            [ VISITOR WALL · POSTGRES-BACKED ]
          </span>
          <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
            Leave a Note
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form onSubmit={(e) => void submit(e)} className="space-y-3 rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/60 p-6 lg:col-span-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name *"
                className="font-mori rounded-xl border border-[#9BA1A5]/30 bg-[#FEFCF4] px-3.5 py-2.5 text-sm text-[#151515] outline-none focus:border-[#2D6DC4]"
              />
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Role (e.g. CTO, Recruiter)"
                className="font-mori rounded-xl border border-[#9BA1A5]/30 bg-[#FEFCF4] px-3.5 py-2.5 text-sm text-[#151515] outline-none focus:border-[#2D6DC4]"
              />
            </div>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Drop a quick endorsement, feedback, or say hi…"
              className="font-mori w-full rounded-xl border border-[#9BA1A5]/30 bg-[#FEFCF4] px-3.5 py-2.5 text-sm text-[#151515] outline-none focus:border-[#2D6DC4]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setEmoji(em)}
                    className={cn(
                      'cursor-pointer rounded-lg border px-2 py-1 text-sm transition-transform hover:scale-110',
                      emoji === em ? 'border-[#2D6DC4] bg-[#2D6DC4]/15' : 'border-transparent bg-[#FEFCF4]',
                    )}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="font-mori-semibold cursor-pointer rounded-xl bg-[#2D6DC4] px-5 py-2.5 text-xs uppercase tracking-[0.08em] text-[#FEFCF4] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? 'Signing…' : 'Sign Guestbook →'}
              </button>
            </div>
            {note && <p className="font-mono-code text-xs text-[#2D6DC4]">{note}</p>}
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {entries.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#9BA1A5]/40 bg-[#F1EFED]/50 p-8 text-center sm:col-span-2">
                <span className="text-2xl">✍️</span>
                <p className="font-mori mt-2 text-sm text-[#151515]/75">
                  Be the first to sign the guestbook — your note will appear here live.
                </p>
              </div>
            )}
            {entries.slice(0, 6).map((entry) => (
              <div key={entry.id} className="flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-5">
                <p className="font-mori text-sm leading-relaxed text-[#151515]/85">
                  <span className="mr-1.5">{entry.emoji}</span>
                  {entry.message}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#9BA1A5]/15 pt-3">
                  <span className="font-mori-semibold text-xs text-[#2D6DC4]">{entry.name}</span>
                  <span className="font-mono-code text-[10px] text-[#9BA1A5]">{entry.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
