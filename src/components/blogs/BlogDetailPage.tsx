'use client'

import { motion } from 'motion/react'
import Link from 'next/link'

import { PhotoView } from '@/components/media/SceneArt'
import { useCursor } from '@/components/site/cursor-context'
import type { BlogPost } from '@/lib/content/types'

export function BlogDetailPage({ post, more }: { post: BlogPost; more: BlogPost[] }) {
  const { hover } = useCursor()
  const blocks = post.content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] pb-24 pt-28 text-[#2D6DC4] md:pt-36">
      <article className="mx-auto max-w-[860px] px-6 md:px-12">
        <Link
          href="/blogs"
          {...hover('small')}
          className="font-mori inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] text-[#9BA1A5] transition-colors hover:text-[#2D6DC4]"
        >
          <span>← All Articles</span>
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="font-mori-semibold rounded bg-[#FAD13B] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[#151515]">
            {post.category}
          </span>
          <span className="font-mono-code text-xs text-[#9BA1A5]">
            {post.publishedAt} · {post.readTime}
          </span>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="font-writer mt-4 text-4xl leading-[1.05] tracking-[-0.04em] text-[#2D6DC4] sm:text-5xl md:text-6xl"
        >
          {post.title}
        </motion.h1>

        <p className="font-writer-text mt-5 text-lg leading-[1.6] text-[#151515]/80 md:text-xl">{post.excerpt}</p>

        {post.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono-code rounded-md border border-[#2D6DC4]/20 bg-[#F1EFED]/70 px-2.5 py-1 text-[11px] text-[#2D6DC4]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#2D6DC4]/15 bg-[#F1EFED]">
          <PhotoView photo={{ image: post.cover, caption: post.title, scene: post.scene }} className="h-full w-full" />
        </div>

        <div className="mt-12 space-y-6">
          {blocks.map((block, index) => {
            if (block.startsWith('## ')) {
              return (
                <h2 key={index} className="font-writer pt-4 text-2xl tracking-[-0.03em] text-[#2D6DC4] sm:text-3xl">
                  {block.replace(/^##\s+/, '')}
                </h2>
              )
            }
            return (
              <p key={index} className="font-writer-text text-lg leading-[1.75] text-[#151515]/85">
                {block}
              </p>
            )
          })}
        </div>
      </article>

      {more.length > 0 && (
        <section className="mx-auto mt-20 max-w-[860px] border-t border-[#9BA1A5]/25 px-6 pt-12 md:px-12">
          <h2 className="font-writer text-3xl tracking-[-0.03em] text-[#2D6DC4]">More Field Notes</h2>
          <div className="mt-6 divide-y divide-[#9BA1A5]/20 border-y border-[#9BA1A5]/20">
            {more.map((item) => (
              <Link
                key={item.slug}
                href={`/blogs/${item.slug}`}
                {...hover('view')}
                className="group flex flex-col justify-between gap-2 py-5 transition-colors hover:bg-[#F1EFED]/50 sm:flex-row sm:items-center sm:px-3"
              >
                <div>
                  <span className="font-mono-code text-[11px] uppercase tracking-[0.06em] text-[#9BA1A5]">
                    {item.category} · {item.publishedAt}
                  </span>
                  <h3 className="font-writer mt-1 text-xl text-[#2D6DC4] transition-colors group-hover:text-[#151515]">{item.title}</h3>
                </div>
                <span className="font-mono-code shrink-0 text-xs text-[#9BA1A5]">{item.readTime} →</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
