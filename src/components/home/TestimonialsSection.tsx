'use client'

import { motion } from 'motion/react'

const LINKEDIN_URL = 'https://www.linkedin.com/in/rakesh-kumar-swain-8259a7164'

const CARDS = [
  {
    badge: 'LinkedIn',
    title: 'Recommendations on LinkedIn',
    text: 'Read what colleagues, mentors and collaborators have written about working with me — directly on my LinkedIn profile.',
    cta: 'Read on LinkedIn ↗',
    href: LINKEDIN_URL,
    external: true,
  },
  {
    badge: 'Masai School',
    title: 'Mentor feedback at Masai',
    text: 'Completed the Full Stack Development program at Masai School with extremely positive feedback from mentors, building a dynamic e-commerce webapp and three more major projects from scratch.',
    cta: 'See my education ↓',
    href: '/about',
    external: false,
  },
  {
    badge: 'Guestbook',
    title: 'Leave a note below',
    text: 'Visitors, recruiters and collaborators — sign the guestbook on this page with a kind word, feedback, or hello. Every note is saved and shown live.',
    cta: 'Sign the guestbook ↓',
    href: '#guestbook',
    external: false,
  },
]

export function TestimonialsSection() {
  return (
    <section className="relative z-30 mx-auto w-full bg-[#F1EFED] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="border-b border-[#9BA1A5]/25 pb-5">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
            [ KIND WORDS · REAL PEOPLE, REAL PROFILES ]
          </span>
          <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">Recommendations</h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CARDS.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-6 shadow-xs"
            >
              <div>
                <span className="font-mono-code inline-block rounded-full bg-[#FAD13B]/35 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-[#151515]">
                  {item.badge}
                </span>
                <h3 className="font-writer mt-4 text-xl text-[#151515]">{item.title}</h3>
                <p className="font-mori mt-2 text-sm leading-relaxed text-[#151515]/80">{item.text}</p>
              </div>
              <a
                href={item.href}
                {...(item.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="font-mono-code mt-6 inline-flex w-fit border-b border-[#2D6DC4] pb-0.5 text-xs text-[#2D6DC4] transition-colors hover:text-[#151515]"
              >
                {item.cta}
              </a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
