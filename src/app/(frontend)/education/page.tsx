import type { Metadata } from 'next'

import { EducationPage } from '@/components/education/EducationPage'
import { getEducationContent, getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent()
  return { title: `Education | ${profile.name}` }
}

export default async function Page() {
  const items = await getEducationContent()
  return <EducationPage items={items} />
}
