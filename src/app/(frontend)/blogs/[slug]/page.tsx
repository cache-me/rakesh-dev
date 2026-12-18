import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BlogDetailPage } from '@/components/blogs/BlogDetailPage'
import { getBlogsContent, getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const [{ profile }, posts] = await Promise.all([getSiteContent(), getBlogsContent()])
  const post = posts.find((p) => p.slug === slug)
  if (!post) return { title: `Not found | ${profile.name}` }
  return { title: `${post.title} | ${profile.name}`, description: post.excerpt }
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params
  const posts = await getBlogsContent()
  const post = posts.find((p) => p.slug === slug)
  if (!post) notFound()
  const more = posts.filter((p) => p.slug !== slug).slice(0, 3)
  return <BlogDetailPage post={post} more={more} />
}
