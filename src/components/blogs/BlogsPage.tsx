'use client'

import { motion } from 'motion/react'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import { PhotoView } from '@/components/media/SceneArt'
import { useCursor } from '@/components/site/cursor-context'
import type { BlogPost } from '@/lib/content/types'
import { cn } from '@/lib/utils'

export function BlogsPage({ posts }: { posts: BlogPost[] }) {
  const { hover } = useCursor()
  const [activeCategory, setActiveCategory] = useState<string>('All')

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)))
    return ['All', ...unique]
  }, [posts])

  const filtered = useMemo(
    () => (activeCategory === 'All' ? posts : posts.filter((p) => p.category === activeCategory)),
    [activeCategory, posts],
  )

  const featured = filtered.find((p) => p.featured) ?? filtered[0] ?? null
  const rest = featured ? filtered.filter((p) => p.id !== featured.id) : filtered

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] pb-24 pt-28 text-[#2D6DC4] md:pt-36">
      <div className="mx-auto max-w-[1280px] px-6 md:px-12">
        <div className="flex flex-col gap-6 border-b border-[#9BA1A5]/25 pb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">[ ENGINEERING NOTES & WRITINGS ]</span>
            <h1 className="font-writer mt-3 text-5xl leading-[0.98] tracking-[-0.04em] text-[#2D6DC4] sm:text-6xl md:text-7xl">
              Field <span className="font-script text-[1.15em] font-normal">notes</span>
            </h1>
            <p className="font-writer-text mt-4 max-w-xl text-base leading-[1.55] text-[#2D6DC4]/85 md:text-lg">
              Deep dives on backend architecture, databases, frontend craft, and the lessons learned shipping software to production.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = cat === activeCategory
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  {...hover('small')}
                  className={cn(
                    'font-mori cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs uppercase tracking-[0.06em] transition-colors',
                    active
                      ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]'
                      : 'border-[#9BA1A5]/35 bg-[#FEFCF4] text-[#2D6DC4] hover:border-[#2D6DC4]',
                  )}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        {featured && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-12"
          >
            <Link
              href={`/blogs/${featured.slug}`}
              {...hover('view')}
              className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-[#2D6DC4]/20 bg-[#F1EFED]/65 transition-colors hover:border-[#2D6DC4] lg:grid-cols-12"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#E8E4DA] lg:col-span-6 lg:aspect-auto">
                <PhotoView
                  photo={{ image: featured.cover, caption: featured.title, scene: featured.scene }}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mori-semibold rounded bg-[#FAD13B] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[#151515]">
                      {featured.category}
                    </span>
                    <span className="font-mono-code text-[11px] text-[#9BA1A5]">
                      {featured.publishedAt} · {featured.readTime}
                    </span>
                  </div>
                  <h2 className="font-writer mt-4 text-3xl leading-[1.1] tracking-[-0.03em] text-[#2D6DC4] transition-colors group-hover:text-[#151515] sm:text-4xl">
                    {featured.title}
                  </h2>
                  <p className="font-writer-text mt-4 text-base leading-[1.6] text-[#151515]/80">{featured.excerpt}</p>
                </div>
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#9BA1A5]/25 pt-5">
                  <div className="flex flex-wrap gap-1.5">
                    {featured.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono-code rounded border border-[#2D6DC4]/20 bg-[#FEFCF4] px-2 py-0.5 text-[10px] text-[#2D6DC4]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="font-mori-semibold inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.08em] text-[#2D6DC4]">
                    <span>Read Article</span>
                    <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        {rest.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Link
                  href={`/blogs/${post.slug}`}
                  {...hover('view')}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#9BA1A5]/25 bg-[#FEFCF4] transition-all duration-200 hover:-translate-y-1 hover:border-[#2D6DC4] hover:shadow-[0_16px_40px_rgba(45,109,196,0.1)]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F1EFED]">
                    <PhotoView
                      photo={{ image: post.cover, caption: post.title, scene: post.scene }}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="font-mono-code flex items-center justify-between text-[11px] text-[#9BA1A5]">
                        <span className="uppercase text-[#2D6DC4]">{post.category}</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="font-writer mt-3 text-2xl leading-[1.15] tracking-[-0.02em] text-[#2D6DC4] transition-colors group-hover:text-[#151515]">
                        {post.title}
                      </h3>
                      <p className="font-writer-text mt-2.5 text-sm leading-[1.6] text-[#151515]/75">{post.excerpt}</p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-[#9BA1A5]/20 pt-4">
                      <span className="font-mono-code text-[11px] text-[#9BA1A5]">{post.publishedAt}</span>
                      <span className="font-mori-semibold text-[11px] uppercase tracking-[0.08em] text-[#2D6DC4]">
                        Read <span className="inline-block transition-transform duration-150 group-hover:translate-x-1">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
