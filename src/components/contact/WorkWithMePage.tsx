'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useState, type FormEvent } from 'react'

import { submitInquiry } from '@/app/(frontend)/work-with-me/actions'
import { CallSlotPicker } from './CallSlotPicker'
import { useCursor } from '@/components/site/cursor-context'
import type { Profile } from '@/lib/content/types'
import { cn } from '@/lib/utils'

const inputClass =
  'w-full rounded-lg border border-[#9BA1A5]/35 bg-[#FEFCF4] px-4 py-3.5 font-mori text-sm text-[#151515] placeholder:text-[#9BA1A5] focus:border-[#2D6DC4] focus:outline-none'
const labelClass = 'mb-2 block font-mori text-xs uppercase tracking-[0.06em] text-[#2D6DC4]'

type Status = 'idle' | 'loading' | 'error' | 'success'

export function WorkWithMePage({ profile }: { profile: Profile }) {
  const { hover } = useCursor()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [types, setTypes] = useState<string[]>([])
  const [otherProject, setOtherProject] = useState('')
  const [scope, setScope] = useState('')
  const [details, setDetails] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const chips = [...profile.services, 'Other']
  const otherSelected = types.includes('Other')

  const toggle = (chip: string) => setTypes((current) => (current.includes(chip) ? current.filter((c) => c !== chip) : [...current, chip]))

  const reset = () => {
    setName('')
    setEmail('')
    setTypes([])
    setOtherProject('')
    setScope('')
    setDetails('')
    setStatus('idle')
    setError('')
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim() || !email.trim() || !email.includes('@')) {
      setStatus('error')
      setError('Please enter your name and a valid email address.')
      return
    }
    setStatus('loading')
    setError('')
    const result = await submitInquiry({
      name,
      email,
      projectTypes: types,
      otherProject: otherSelected ? otherProject : '',
      scope,
      details,
    })
    if (result.ok) {
      setStatus('success')
    } else {
      setStatus('error')
      setError(result.error)
    }
  }

  const telHref = `tel:${profile.phone.replace(/[^\d+]/g, '')}`

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] pb-24 pt-28 text-[#2D6DC4] md:pt-36">
      <div className="mx-auto max-w-[1360px] px-6 md:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col gap-10 lg:col-span-5">
            <div>
              <h1 className="font-writer text-5xl leading-[0.98] tracking-[-0.04em] text-[#2D6DC4] sm:text-6xl md:text-7xl">
                Work <span className="font-script text-[1.15em] font-normal">together?</span>
              </h1>
              <p className="font-writer-text mt-6 max-w-md text-base leading-[1.55] text-[#2D6DC4]/85 md:text-lg">
                Looking for a {profile.role} who ships complex web apps, scalable APIs and production infrastructure end-to-end? Send a note or
                reach out directly.
              </p>
              <div className="mt-10 space-y-6 border-t border-[#9BA1A5]/25 pt-8">
                <div>
                  <p className="font-mori text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">DIRECT EMAIL</p>
                  <a
                    href={`mailto:${profile.email}`}
                    {...hover('arrow')}
                    className="font-writer mt-1 inline-flex items-center gap-2 text-xl text-[#2D6DC4] transition-colors hover:text-[#151515] md:text-2xl"
                  >
                    <span>{profile.email}</span>
                    <span aria-hidden="true" className="text-sm">
                      ↗
                    </span>
                  </a>
                </div>
                {profile.phone && (
                  <div>
                    <p className="font-mori text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">CONTACT NUMBER</p>
                    <a
                      href={telHref}
                      {...hover('arrow')}
                      className="font-writer mt-1 inline-flex items-center gap-2 text-xl tabular-nums text-[#2D6DC4] transition-colors hover:text-[#151515] md:text-2xl"
                    >
                      <span>{profile.phone}</span>
                      <span aria-hidden="true" className="text-sm">
                        ↗
                      </span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#9BA1A5]/20 bg-[#F1EFED]/70 p-6 sm:p-10 md:p-12">
              {status === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex min-h-[420px] flex-col items-center justify-center text-center"
                >
                  <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#FAD13B] text-xl text-[#151515]">✓</span>
                  <h2 className="font-writer text-4xl tracking-[-0.04em] text-[#2D6DC4] md:text-5xl">GOT IT!</h2>
                  <p className="font-writer-text mt-3 max-w-sm text-base text-[#151515]/80">
                    Thanks for reaching out, {name}. I&apos;ll get back to you within 1–2 business days (unless I&apos;m mid-deploy!).
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    className="font-mori-semibold mt-8 cursor-pointer border border-[#2D6DC4] px-6 py-3 text-xs uppercase tracking-[0.08em] text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
                  >
                    Send Another Note
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="space-y-8">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className={labelClass}>
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Rohan Sharma"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className={labelClass}>
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="rohan@company.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="font-mori mb-3 text-xs uppercase tracking-[0.06em] text-[#2D6DC4]">What&apos;s Your Project About?</p>
                    <div className="flex flex-wrap gap-2.5">
                      {chips.map((chip) => {
                        const active = types.includes(chip)
                        return (
                          <button
                            key={chip}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggle(chip)}
                            className={cn(
                              'font-mori cursor-pointer whitespace-nowrap rounded-lg border px-4 py-2.5 text-xs transition-all duration-150',
                              active
                                ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]'
                                : 'border-[#9BA1A5]/35 bg-[#FEFCF4] text-[#151515] hover:border-[#2D6DC4]',
                            )}
                          >
                            {chip}
                          </button>
                        )
                      })}
                    </div>
                    <AnimatePresence>
                      {otherSelected && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="mt-4"
                        >
                          <label htmlFor="contact-other-project" className={labelClass}>
                            Please specify
                          </label>
                          <input
                            id="contact-other-project"
                            type="text"
                            value={otherProject}
                            onChange={(e) => setOtherProject(e.target.value)}
                            placeholder="e.g., Chrome extension, legacy migration, mobile app..."
                            className={cn(inputClass, 'border-[#2D6DC4]/45')}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <label htmlFor="contact-scope" className={labelClass}>
                      Timeline or Engagement Scope
                    </label>
                    <input
                      id="contact-scope"
                      type="text"
                      value={scope}
                      onChange={(e) => setScope(e.target.value)}
                      placeholder="Full-time role / 4–8 week build"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-details" className={labelClass}>
                      Share More Details
                    </label>
                    <textarea
                      id="contact-details"
                      rows={4}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Product goals, tech stack, team setup, repo or links..."
                      className={cn(inputClass, 'resize-y')}
                    />
                  </div>

                  {status === 'error' && (
                    <p role="alert" className="font-mori rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                      Something went wrong · {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    {...hover('arrow')}
                    className="font-mori-semibold inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg bg-[#2D6DC4] px-8 py-4 text-xs uppercase tracking-[0.1em] text-[#FEFCF4] transition-colors hover:bg-[#FAD13B] hover:text-[#151515] disabled:opacity-60"
                  >
                    {status === 'loading' ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        <span>SENDING...</span>
                      </>
                    ) : (
                      <span>SEND</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
        <CallSlotPicker />
      </div>
    </main>
  )
}
