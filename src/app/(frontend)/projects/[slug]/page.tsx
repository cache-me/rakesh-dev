import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CaseStudyPage } from '@/components/work/CaseStudyPage'
import { getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const { profile, projects } = await getSiteContent()
  const project = projects.find((p) => p.slug === slug)
  if (!project) return { title: `Not found | ${profile.name}` }
  return { title: `${project.title} | ${profile.name}`, description: project.summary }
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params
  const { projects } = await getSiteContent()
  const project = projects.find((p) => p.slug === slug)
  if (!project) notFound()
  const more = projects.filter((p) => p.slug !== slug).slice(0, 4)
  return <CaseStudyPage project={project} more={more} />
}
