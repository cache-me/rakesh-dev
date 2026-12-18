import { HomePage } from '@/components/home/HomePage'
import { getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const { profile, projects } = await getSiteContent()
  return <HomePage profile={profile} projects={projects} />
}
