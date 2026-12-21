'use client'

const INTRO_URL = process.env.NEXT_PUBLIC_INTRO_VIDEO_URL || ''

function youtubeEmbedUrl(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/)
  return m ? `https://www.youtube.com/embed/${m[1]}` : null
}

export function VideoIntroSection() {
  const yt = INTRO_URL ? youtubeEmbedUrl(INTRO_URL) : null
  const isFile = /\.(mp4|webm|mov)(\?|#|$)/i.test(INTRO_URL)

  return (
    <section id="video-intro" className="relative z-30 mx-auto w-full scroll-mt-24 bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="border-b border-[#9BA1A5]/25 pb-5">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
            [ 60-SECOND ASYNC INTRO ]
          </span>
          <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
            Meet Rakesh in 60 seconds
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-[#9BA1A5]/30 bg-[#151515] shadow-sm lg:col-span-7">
            {yt ? (
              <iframe
                src={yt}
                title="60-second video introduction by Rakesh Swain"
                className="aspect-video w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : isFile ? (
              <video src={INTRO_URL} controls playsInline className="aspect-video w-full" preload="metadata" />
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center gap-3 p-8 text-center">
                <span className="text-4xl">🎥</span>
                <p className="font-writer text-xl text-[#FEFCF4]">60-second intro coming soon</p>
                <p className="font-mono-code max-w-md text-[11px] leading-relaxed text-[#9BA1A5]">
                  Set NEXT_PUBLIC_INTRO_VIDEO_URL in .env (YouTube link or .mp4 URL) and restart the server —
                  the player appears here automatically.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 lg:col-span-5">
            {[
              ['0:00', 'Who I am', 'Software Developer at Prodios Lab, Dehradun — building e-governance platforms for Uttarakhand.'],
              ['0:15', 'What I build', 'End-to-end web apps with React, Next.js, NestJS and type-safe APIs (tRPC, ts-rest), plus secure payment & Aadhaar integrations.'],
              ['0:35', 'Proof it works', 'Live platforms citizens use daily — Apuni Sarkar e-Services, UCC Uttarakhand and the ITDA Portal.'],
              ['0:50', 'Why hire me', 'Ownership from database to UI, clear communication with stakeholders, and honest timelines. Book a 15-min call!'],
            ].map(([t, title, desc]) => (
              <div key={t} className="flex gap-4 rounded-2xl border border-[#9BA1A5]/25 bg-[#F1EFED]/60 p-4">
                <span className="font-mono-code shrink-0 rounded-full bg-[#FAD13B] px-2.5 py-1 text-[11px] font-bold text-[#151515]">{t}</span>
                <div>
                  <p className="font-mori-semibold text-sm text-[#151515]">{title}</p>
                  <p className="font-mori mt-0.5 text-xs leading-relaxed text-[#151515]/75">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
