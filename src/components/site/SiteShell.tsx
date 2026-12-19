'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useState } from 'react'

import type { Profile } from '@/lib/content/types'
import { AmbientAudio } from './AmbientAudio'
import { CommandPalette } from './CommandPalette'
import { CursorProvider } from './cursor-context'
import { CustomCursor } from './CustomCursor'
import { PortfolioChatbot } from './PortfolioChatbot'
import { Preloader } from './Preloader'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

type ShellProfile = Pick<Profile, 'name' | 'role' | 'email' | 'linkedinUrl' | 'githubUrl' | 'greetings'>

export function SiteShell({ profile, children }: { profile: ShellProfile; children: React.ReactNode }) {
  const pathname = usePathname()
  const [introDone, setIntroDone] = useState(false)
  const finishIntro = useCallback(() => setIntroDone(true), [])
  const isCaseStudy = pathname.startsWith('/projects/')

  return (
    <CursorProvider>
      <div className="min-h-screen bg-[#FEFCF4] text-[#151515]">
        {!introDone && pathname === '/' && <Preloader words={profile.greetings} onComplete={finishIntro} />}
        <CustomCursor />
        <AmbientAudio />
        <PortfolioChatbot />
        <CommandPalette profile={profile} />
        <SiteHeader name={profile.name} theme={isCaseStudy ? 'white' : 'blue'} />
        {children}
        <SiteFooter
          name={profile.name}
          role={profile.role}
          email={profile.email}
          linkedinUrl={profile.linkedinUrl}
          githubUrl={profile.githubUrl}
          showBuildTogether={pathname !== '/work-with-me'}
        />
      </div>
    </CursorProvider>
  )
}
