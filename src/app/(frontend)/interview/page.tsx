import type { Metadata } from 'next'

import { InterviewPage } from '@/components/interview/InterviewPage'

export const metadata: Metadata = {
  title: 'Interview Rakesh (AI) | Rakesh Swain',
  description: 'AI mock interview grounded in Rakesh Swain’s real projects and experience.',
}

export default function Page() {
  return <InterviewPage />
}
