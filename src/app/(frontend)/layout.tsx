import type { Metadata } from 'next'
import { Caveat, Geist, Gochi_Hand, JetBrains_Mono, Newsreader, Space_Grotesk } from 'next/font/google'
import React from 'react'

import { SiteShell } from '@/components/site/SiteShell'
import { getSiteContent } from '@/lib/content'

import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const jetbrainsMono = JetBrains_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })
const newsreader = Newsreader({ variable: '--font-newsreader', subsets: ['latin'] })
const caveat = Caveat({ variable: '--font-caveat', subsets: ['latin'] })
const gochiHand = Gochi_Hand({ variable: '--font-handwriting', subsets: ['latin'], weight: '400' })
const spaceGrotesk = Space_Grotesk({ variable: '--font-grotesk', subsets: ['latin'] })

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent()
  return {
    title: `${profile.name} | ${profile.headlineTop} ${profile.headlineBottom}`,
    description: profile.bio,
  }
}

export default async function FrontendLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profile } = await getSiteContent()

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${jetbrainsMono.variable} ${newsreader.variable} ${caveat.variable} ${gochiHand.variable} ${spaceGrotesk.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#FAD13B] selection:text-[#151515]">
        <SiteShell
          profile={{
            name: profile.name,
            role: profile.role,
            email: profile.email,
            linkedinUrl: profile.linkedinUrl,
            githubUrl: profile.githubUrl,
            greetings: profile.greetings,
          }}
        >
          {children}
        </SiteShell>
      </body>
    </html>
  )
}
