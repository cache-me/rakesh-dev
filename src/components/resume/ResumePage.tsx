'use client'

import Link from 'next/link'

import type { EducationItem, ExperienceItem, Profile, Project } from '@/lib/content/types'

interface ResumeProps {
  profile: Profile
  experiences: ExperienceItem[]
  education: EducationItem[]
  projects: Project[]
}

export function ResumePage({ profile, experiences, education, projects }: ResumeProps) {
  const allSkills = Array.from(
    new Set([
      ...experiences.flatMap((e) => e.techStack),
      ...projects.flatMap((p) => p.techStack),
    ]),
  ).slice(0, 20)

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] px-6 pb-20 pt-28 text-[#151515] md:px-12 print:bg-white print:p-0">
      <div className="mx-auto max-w-[920px]">
        {/* Action bar (hidden in PDF print) */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
              [ ATS-FRIENDLY · LIVE SYNCED FROM CMS ]
            </span>
            <h1 className="font-writer mt-1 text-3xl text-[#2D6DC4] md:text-4xl">Interactive Resume</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/#jd-match"
              className="font-mono-code rounded-lg border border-[#2D6DC4]/30 px-4 py-2.5 text-xs text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
            >
              AI JD Match ✦
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="font-mori-semibold cursor-pointer rounded-lg bg-[#FAD13B] px-5 py-2.5 text-xs uppercase tracking-[0.08em] text-[#151515] shadow-xs transition-transform hover:scale-[1.02]"
            >
              Download PDF ↓
            </button>
          </div>
        </div>

        {/* Printable ATS Resume Sheet */}
        <article className="rounded-2xl border border-[#9BA1A5]/30 bg-white p-8 shadow-sm md:p-12 print:rounded-none print:border-0 print:p-6 print:shadow-none">
          <header className="border-b-2 border-[#151515] pb-5">
            <h2 className="font-writer text-4xl tracking-tight text-[#151515]">{profile.name}</h2>
            <p className="font-mori-semibold mt-1 text-sm uppercase tracking-[0.06em] text-[#2D6DC4]">{profile.role}</p>
            <div className="font-mono-code mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#151515]/80">
              <span>{profile.email}</span>
              {profile.phone && <span>{profile.phone}</span>}
              <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="underline">
                {profile.githubUrl.replace(/^https?:\/\//, '')}
              </a>
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="underline">
                LinkedIn
              </a>
            </div>
          </header>

          {/* Summary */}
          <section className="mt-6">
            <h3 className="font-mono-code text-xs font-bold uppercase tracking-[0.1em] text-[#2D6DC4]">Summary</h3>
            <p className="font-mori mt-2 text-sm leading-relaxed text-[#151515]/85">{profile.bio}</p>
          </section>

          {/* Technical Skills */}
          {allSkills.length > 0 && (
            <section className="mt-6">
              <h3 className="font-mono-code text-xs font-bold uppercase tracking-[0.1em] text-[#2D6DC4]">Technical Skills</h3>
              <p className="font-mori mt-2 text-sm leading-relaxed text-[#151515]/85">{allSkills.join(' · ')}</p>
            </section>
          )}

          {/* Experience */}
          <section className="mt-6">
            <h3 className="font-mono-code text-xs font-bold uppercase tracking-[0.1em] text-[#2D6DC4]">Experience</h3>
            <div className="mt-3 space-y-5">
              {experiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-mori-semibold text-base text-[#151515]">
                      {exp.role} — <span className="text-[#2D6DC4]">{exp.company}</span>
                    </h4>
                    <span className="font-mono-code text-xs text-[#9BA1A5]">
                      {exp.period} {exp.location ? `· ${exp.location}` : ''}
                    </span>
                  </div>
                  <p className="font-mori mt-1 text-sm text-[#151515]/80">{exp.summary}</p>
                  {exp.highlights.length > 0 && (
                    <ul className="font-mori mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[#151515]/85">
                      {exp.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Selected Projects */}
          <section className="mt-6">
            <h3 className="font-mono-code text-xs font-bold uppercase tracking-[0.1em] text-[#2D6DC4]">Selected Projects</h3>
            <div className="mt-3 space-y-3">
              {projects.slice(0, 4).map((proj) => (
                <div key={proj.slug}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link href={`/projects/${proj.slug}`} className="font-mori-semibold text-sm text-[#151515] hover:text-[#2D6DC4] hover:underline">
                      {proj.title} — {proj.subtitle}
                    </Link>
                    <span className="font-mono-code text-[11px] text-[#9BA1A5]">{proj.year}</span>
                  </div>
                  <p className="font-mori mt-0.5 text-xs leading-relaxed text-[#151515]/80">{proj.summary}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="mt-6">
            <h3 className="font-mono-code text-xs font-bold uppercase tracking-[0.1em] text-[#2D6DC4]">Education</h3>
            <div className="mt-3 space-y-3">
              {education.map((ed) => (
                <div key={ed.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h4 className="font-mori-semibold text-sm text-[#151515]">{ed.degree}</h4>
                    <p className="font-mori text-xs text-[#151515]/75">
                      {ed.institution} {ed.grade ? `· ${ed.grade}` : ''}
                    </p>
                  </div>
                  <span className="font-mono-code text-xs text-[#9BA1A5]">{ed.period}</span>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </main>
  )
}
