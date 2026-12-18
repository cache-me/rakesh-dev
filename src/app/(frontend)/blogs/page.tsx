import type { Metadata } from 'next'

import { BlogsPage } from '@/components/blogs/BlogsPage'
import { getBlogsContent, getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent()
  return { title: `Blogs | ${profile.name}` }
}

export default async function Page() {
  const posts = await getBlogsContent()
  return <BlogsPage posts={posts} />
}
