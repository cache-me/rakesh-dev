'use client'

import Link from 'next/link'

import { useCursor } from './cursor-context'
import { SystemHealthBadge } from './SystemHealthBadge'

export function SiteFooter({
  name,
  role,
  email,
  linkedinUrl,
  githubUrl,
  showBuildTogether = true,
}: {
  name: string
  role: string
  email: string
  linkedinUrl: string
  githubUrl: string
  showBuildTogether?: boolean
}) {
  const { hover } = useCursor()
  const year = new Date().getFullYear()
  const linkClass =
    'inline-flex items-center justify-between gap-2 whitespace-nowrap uppercase transition-colors hover:text-[#151515]'

  return (
    <footer className="relative z-30 w-full overflow-hidden bg-[#FEFCF4] pb-10 pt-6 text-[#2D6DC4] print:hidden">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        {showBuildTogether && (
          <div className="mb-14 flex justify-center md:mb-20">
            <Link href="/work-with-me" {...hover('work')} className="group w-full text-center">
              <span className="font-writer block text-[clamp(4rem,15vw,14.5rem)] leading-[0.9] tracking-[-0.05em] text-[#2D6DC4] transition-opacity duration-200 group-hover:opacity-85">
                build together?
              </span>
            </Link>
          </div>
        )}
        <div className="flex flex-col items-start justify-between gap-8 pt-4 sm:flex-row sm:items-end">
          <Link href="/" {...hover('small')} className="text-left">
            <p className="font-script text-3xl leading-none text-[#2D6DC4] md:text-4xl">{name}</p>
            <p className="font-mori mt-1 text-xs tabular-nums text-[#2D6DC4]/75">
              {role} · {year}
            </p>
          </Link>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <SystemHealthBadge />
            <div className="font-mori flex items-center gap-10 text-[11px] tracking-[0.04em] text-[#2D6DC4]">
            <a href={`mailto:${email}`} {...hover('arrow')} className={linkClass}>
              <span>EMAIL</span>
              <span aria-hidden="true" className="text-[10px]">
                ↗
              </span>
            </a>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" {...hover('arrow')} className={linkClass}>
              <span>GITHUB</span>
              <span aria-hidden="true" className="text-[10px]">
                ↗
              </span>
            </a>
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" {...hover('arrow')} className={linkClass}>
              <span>LINKEDIN</span>
              <span aria-hidden="true" className="text-[10px]">
                ↗
              </span>
            </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
