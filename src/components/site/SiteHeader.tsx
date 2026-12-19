'use client'

import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { useCursor } from './cursor-context'
import { Logo } from './Logo'

export function SiteHeader({ name, theme = 'blue' }: { name: string; theme?: 'blue' | 'white' }) {
  const pathname = usePathname()
  const { hover } = useCursor()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('rs_portfolio_theme')
      if (saved === 'dark') {
        document.documentElement.dataset.theme = 'dark'
        setDark(true)
      }
    } catch {
      // ignore
    }
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    try {
      window.localStorage.setItem('rs_portfolio_theme', next ? 'dark' : 'light')
    } catch {
      // ignore
    }
  }

  useEffect(() => setMenuOpen(false), [pathname])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      setPastHero(y > Math.min(800, Math.max(420, window.innerHeight * 0.66)) - 84)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const white = theme === 'white' && !pastHero && !menuOpen
  const solid = !white && (scrolled || pathname !== '/')
  const tone = white ? 'text-[#FEFCF4]' : 'text-[#2D6DC4]'
  const hoverTone = white ? 'hover:text-[#FAD13B]' : 'hover:text-[#151515]'
  const dot = white ? 'bg-[#FEFCF4]' : 'bg-[#2D6DC4]'
  const close = () => setMenuOpen(false)

  return (
    <>
      <header
        className={cn(
          'fixed left-0 right-0 top-0 z-50 transition-all duration-300 print:hidden',
          white
            ? 'bg-gradient-to-b from-[#151515]/65 via-[#151515]/30 to-transparent'
            : solid
              ? 'border-b border-[#2D6DC4]/12 bg-[#FEFCF4]/92 shadow-[0_6px_24px_rgba(21,21,21,0.05)] backdrop-blur-md'
              : 'bg-transparent',
        )}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4 md:px-12 md:py-5">
          <Link
            href="/"
            onClick={close}
            {...hover('small')}
            aria-label={`${name} Home`}
            className="flex shrink-0 items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D6DC4]"
          >
            <Logo name={name} color={white ? 'white' : 'blue'} />
          </Link>

          <nav
            aria-label="Primary Navigation"
            className={cn('font-mori hidden items-center gap-5 text-[12px] tracking-[0.04em] lg:flex lg:gap-6 lg:text-[13px]', tone)}
          >
            {[
              ['/about', '[ ABOUT ]', pathname === '/about'],
              ['/#images', '[ WORK ]', false],
              ['/experience', '[ EXPERIENCE ]', pathname === '/experience'],
              ['/education', '[ EDUCATION ]', pathname === '/education'],
              ['/blogs', '[ BLOGS ]', pathname.startsWith('/blogs')],
              ['/playground', '[ PLAY ]', pathname === '/playground'],
            ].map(([href, label, active]) => (
              <Link
                key={href as string}
                href={href as string}
                {...hover('small')}
                className={cn(
                  'shrink-0 whitespace-nowrap transition-colors duration-200',
                  hoverTone,
                  active && 'underline underline-offset-4',
                )}
              >
                {label as string}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('rs:open-recruiter'))}
              title="60-second Recruiter Brief"
              className={cn(
                'font-mono-code hidden cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.06em] transition-colors xl:inline-flex',
                white
                  ? 'border-[#FAD13B]/60 bg-[#FAD13B]/15 text-[#FAD13B] hover:bg-[#FAD13B] hover:text-[#151515]'
                  : 'border-[#2D6DC4]/25 bg-[#FAD13B]/30 text-[#151515] hover:bg-[#FAD13B]',
              )}
            >
              ⚡ Recruiter
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={dark ? 'Light Mode' : 'Dark Mode'}
              className={cn(
                'font-mono-code hidden cursor-pointer items-center justify-center rounded border px-2 py-1.5 text-[11px] transition-colors md:inline-flex',
                white
                  ? 'border-[#FEFCF4]/40 text-[#FEFCF4] hover:border-[#FAD13B] hover:text-[#FAD13B]'
                  : 'border-[#9BA1A5]/40 text-[#2D6DC4] hover:border-[#2D6DC4]',
              )}
            >
              {dark ? '☀' : '☾'}
            </button>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('rs:open-cmd'))}
              aria-label="Open Command Palette"
              title="Command Palette (Cmd+K / Ctrl+K)"
              className={cn(
                'font-mono-code hidden cursor-pointer items-center gap-1 rounded border px-2 py-1.5 text-[11px] transition-colors md:inline-flex',
                white
                  ? 'border-[#FEFCF4]/40 text-[#FEFCF4] hover:border-[#FAD13B] hover:text-[#FAD13B]'
                  : 'border-[#9BA1A5]/40 text-[#2D6DC4] hover:border-[#2D6DC4]',
              )}
            >
              ⌘K
            </button>
            <Link
              href="/work-with-me"
              {...hover('small')}
              className={cn(
                'font-mori-semibold hidden shrink-0 items-center justify-center whitespace-nowrap border px-4 py-2 text-[12px] uppercase tracking-[0.06em] transition-all duration-200 md:inline-flex',
                white
                  ? 'border-[#FEFCF4]/75 bg-[#151515]/25 text-[#FEFCF4] hover:bg-[#FEFCF4] hover:text-[#151515]'
                  : 'border-[#2D6DC4] text-[#2D6DC4] hover:bg-[#2D6DC4] hover:text-[#FEFCF4]',
              )}
            >
              WORK WITH ME
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="flex h-11 w-11 cursor-pointer items-center justify-center lg:hidden"
            >
              <div className="grid grid-cols-1 gap-[5px]">
                <span
                  className={cn(
                    'block h-[5px] w-[5px] transition-transform duration-200',
                    dot,
                    menuOpen && 'translate-y-[10px] rotate-45',
                  )}
                />
                <span
                  className={cn('block h-[5px] w-[5px] transition-opacity duration-200', dot, menuOpen ? 'opacity-0' : 'opacity-100')}
                />
                <span
                  className={cn(
                    'block h-[5px] w-[5px] transition-transform duration-200',
                    dot,
                    menuOpen && '-translate-y-[10px] -rotate-45',
                  )}
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#FEFCF4] px-8 pb-12 pt-28 lg:hidden"
          >
            <div className="flex flex-col gap-5">
              {[
                ['/', 'Home'],
                ['/about', '[ ABOUT ]'],
                ['/#images', '[ WORK ]'],
                ['/experience', '[ EXPERIENCE ]'],
                ['/education', '[ EDUCATION ]'],
                ['/blogs', '[ BLOGS ]'],
                ['/playground', '[ PLAY ]'],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  className="font-writer text-left text-4xl tracking-tight text-[#2D6DC4]"
                >
                  {label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-4 border-t border-[#9BA1A5]/25 pt-6">
              <Link
                href="/work-with-me"
                onClick={close}
                className="font-mori-semibold w-full bg-[#2D6DC4] py-4 text-center text-sm uppercase tracking-[0.06em] text-[#FEFCF4]"
              >
                WORK WITH ME
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
