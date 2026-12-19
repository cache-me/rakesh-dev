import type { Metadata } from 'next'

import { DevTerminal } from '@/components/terminal/DevTerminal'
import { getExperienceContent, getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Terminal | Rakesh Swain',
  description: 'Interactive CLI terminal for exploring Rakesh Swain’s engineering portfolio.',
}

export default async function Page() {
  const [{ profile, projects }, experiences] = await Promise.all([getSiteContent(), getExperienceContent()])
  return <DevTerminal profile={profile} projects={projects} experiences={experiences} />
}
