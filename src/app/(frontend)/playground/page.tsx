import type { Metadata } from 'next'

import { PlaygroundPage } from '@/components/playground/PlaygroundPage'
import { getPlaygroundContent, getSiteContent } from '@/lib/content'
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent()
  return { title: `Playground | ${profile.name}` }
}

export default async function Page() {
  const [{ profile }, content] = await Promise.all([getSiteContent(), getPlaygroundContent()])
  const firstName = profile.name.trim().split(/\s+/)[0]
  const rival = !firstName || firstName === 'Your' ? 'Dev' : firstName
  return <PlaygroundPage content={content} rival={rival} />
}
