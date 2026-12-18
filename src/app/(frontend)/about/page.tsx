import type { Metadata } from 'next'

import { AboutPage } from '@/components/about/AboutPage'
import { getAboutContent, getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent()
  return { title: `About | ${profile.name}` }
}

export default async function Page() {
  const [{ profile, projects }, about] = await Promise.all([getSiteContent(), getAboutContent()])
  return <AboutPage about={about} profile={profile} projects={projects} />
}
