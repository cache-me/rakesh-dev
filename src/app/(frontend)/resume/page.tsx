import type { Metadata } from 'next'

import { ResumePage } from '@/components/resume/ResumePage'
import { getEducationContent, getExperienceContent, getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Resume | Rakesh Swain',
  description: 'Interactive ATS-friendly resume and PDF download for Rakesh Swain.',
}

export default async function Page() {
  const [{ profile, projects }, experiences, education] = await Promise.all([
    getSiteContent(),
    getExperienceContent(),
    getEducationContent(),
  ])
  return <ResumePage profile={profile} experiences={experiences} education={education} projects={projects} />
}
