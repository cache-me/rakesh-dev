import type { Metadata } from 'next'

import { ExperiencePage } from '@/components/experience/ExperiencePage'
import { getExperienceContent, getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent()
  return { title: `Experience | ${profile.name}` }
}

export default async function Page() {
  const items = await getExperienceContent()
  return <ExperiencePage items={items} />
}
