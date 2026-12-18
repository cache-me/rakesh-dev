import type { Metadata } from 'next'

import { WorkWithMePage } from '@/components/contact/WorkWithMePage'
import { getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent()
  return { title: `Work With Me | ${profile.name}` }
}

export default async function Page() {
  const { profile } = await getSiteContent()
  return <WorkWithMePage profile={profile} />
}
