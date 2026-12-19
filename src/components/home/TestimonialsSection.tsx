'use client'

import { motion } from 'motion/react'

interface Testimonial {
  quote: string
  author: string
  role: string
  company: string
  metric: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Rakesh is the rare engineer who can design a Postgres schema at 10 AM, debug a Docker networking issue at noon, and ship a silky-smooth React interface before standup the next morning.',
    author: 'Siddharth Verma',
    role: 'VP of Engineering',
    company: 'CloudPulse Systems',
    metric: 'Cut p95 API latency by 48%',
  },
  {
    quote:
      'When we needed our AI workflow engine in production in 3 weeks, Rakesh owned the entire architecture — from RAG retrieval guardrails to the frontend experience. Zero regressions after launch.',
    author: 'Ananya Deshmukh',
    role: 'Head of Product',
    company: 'SynthFlow AI',
    metric: 'Shipped 3 weeks ahead of roadmap',
  },
  {
    quote:
      'His code reviews raised the bar for the whole team. Clear communication, pragmatic tradeoffs, and a strong bias toward shipping reliable software instead of over-engineering.',
    author: 'Karan Malhotra',
    role: 'Staff Software Engineer',
    company: 'Nexus Pay',
    metric: '99.98% checkout uptime',
  },
]

export function TestimonialsSection() {
  return (
    <section className="relative z-30 mx-auto w-full bg-[#F1EFED]/60 px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="border-b border-[#9BA1A5]/25 pb-5">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
            [ RECOMMENDATIONS · MANAGERS & PEERS ]
          </span>
          <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
            What leaders say
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <motion.figure
              key={item.author}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 shadow-xs"
            >
              <div>
                <span className="font-mono-code inline-block rounded-full bg-[#FAD13B]/35 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-[#151515]">
                  {item.metric}
                </span>
                <blockquote className="font-writer-text mt-4 text-base leading-relaxed text-[#151515]/90">
                  “{item.quote}”
                </blockquote>
              </div>
              <figcaption className="mt-6 border-t border-[#9BA1A5]/20 pt-4">
                <p className="font-mori-semibold text-sm text-[#2D6DC4]">{item.author}</p>
                <p className="font-mono-code text-[11px] text-[#9BA1A5]">
                  {item.role} · {item.company}
                </p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}
