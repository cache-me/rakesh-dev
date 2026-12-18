import { useId } from 'react'

import type { ArtTheme, Img } from '@/lib/content/types'
import { cn } from '@/lib/utils'

interface Tones {
  bg: string
  panel: string
  ink: string
  a: string
  b: string
  c: string
  soft: string
}

const HALFTONE: Tones = {
  bg: '#EFEFEF',
  panel: '#FFFFFF',
  ink: '#2D6DC4',
  a: '#2D6DC4',
  b: 'rgba(45,109,196,0.45)',
  c: 'rgba(45,109,196,0.25)',
  soft: 'rgba(45,109,196,0.1)',
}

const COLOR: Record<ArtTheme, Tones> = {
  dashboard: { bg: '#DCEBFA', panel: '#FFFFFF', ink: '#151515', a: '#2D6DC4', b: '#FAD13B', c: '#FF8A65', soft: '#EAF2FB' },
  editor: { bg: '#F6E7CF', panel: '#FFFFFF', ink: '#151515', a: '#2D6DC4', b: '#FF7A59', c: '#FAD13B', soft: '#FBF4E8' },
  ledger: { bg: '#D9F0E3', panel: '#FFFFFF', ink: '#14352A', a: '#2F7D5B', b: '#FAD13B', c: '#2D6DC4', soft: '#EEF8F2' },
  ai: { bg: '#E6E1FA', panel: '#FFFFFF', ink: '#1E1640', a: '#6D5BD0', b: '#FF8FB1', c: '#2D6DC4', soft: '#F3F0FE' },
  terminal: { bg: '#151515', panel: '#1F2430', ink: '#E9ECF2', a: '#3FB950', b: '#FAD13B', c: '#82AAFF', soft: '#2A3142' },
}

function Window({ t, x, y, w, h, children }: { t: Tones; x: number; y: number; w: number; h: number; children?: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="6" y="10" width={w} height={h} rx="12" fill={t.a} fillOpacity="0.18" />
      <rect width={w} height={h} rx="12" fill={t.panel} stroke={t.a} strokeWidth="2.4" />
      <rect width={w} height="26" rx="11" fill={t.a} />
      <rect y="16" width={w} height="10" fill={t.a} />
      <circle cx="16" cy="13" r="4" fill={t.bg} />
      <circle cx="28" cy="13" r="4" fill={t.bg} fillOpacity="0.6" />
      <circle cx="40" cy="13" r="4" fill={t.bg} fillOpacity="0.35" />
      {children}
    </g>
  )
}

function ThemeArt({ theme, t, gridId }: { theme: ArtTheme; t: Tones; gridId: string }) {
  return (
    <svg viewBox="0 0 400 370" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" aria-hidden="true">
      <defs>
        <pattern id={gridId} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M 22 0 L 0 0 0 22" stroke={t.a} strokeOpacity="0.18" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="400" height="370" fill={t.bg} />
      <rect width="400" height="370" fill={`url(#${gridId})`} />

      {theme === 'dashboard' && (
        <>
          <circle cx="330" cy="70" r="34" fill={t.b} fillOpacity="0.5" />
          <Window t={t} x={40} y={60} w={290} h={220}>
            <rect x="14" y="40" width="54" height="166" rx="6" fill={t.soft} />
            {[52, 70, 88, 106].map((y, i) => (
              <rect key={y} x="22" y={y} width={i === 0 ? 34 : 26} height="6" rx="3" fill={t.a} fillOpacity={i === 0 ? 1 : 0.4} />
            ))}
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${80 + i * 66} 40)`}>
                <rect width="58" height="40" rx="6" fill={t.soft} />
                <rect x="8" y="9" width="24" height="5" rx="2.5" fill={t.ink} fillOpacity="0.4" />
                <rect x="8" y="21" width="36" height="10" rx="3" fill={[t.a, t.b, t.c][i]} />
              </g>
            ))}
            <rect x="80" y="92" width="190" height="112" rx="8" fill={t.soft} />
            <path d="M92 182 L120 150 L146 162 L176 122 L206 140 L236 110 L258 124" stroke={t.a} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M92 182 L120 150 L146 162 L176 122 L206 140 L236 110 L258 124 L258 196 L92 196Z" fill={t.a} fillOpacity="0.15" />
            {[100, 128, 156, 184, 212, 240].map((x, i) => (
              <rect key={x} x={x} y={196 - (i % 3) * 8 - 10} width="10" height={(i % 3) * 8 + 10} rx="2" fill={t.c} fillOpacity="0.7" />
            ))}
          </Window>
          <g transform="translate(268 218)">
            <rect width="104" height="72" rx="10" fill={t.panel} stroke={t.a} strokeWidth="2" />
            <circle cx="30" cy="36" r="20" stroke={t.soft} strokeWidth="8" />
            <path d="M30 16 A20 20 0 1 1 12 46" stroke={t.b} strokeWidth="8" strokeLinecap="round" />
            <rect x="60" y="26" width="32" height="6" rx="3" fill={t.ink} fillOpacity="0.45" />
            <rect x="60" y="40" width="22" height="6" rx="3" fill={t.a} />
          </g>
        </>
      )}

      {theme === 'editor' && (
        <>
          <Window t={t} x={36} y={48} w={300} h={240}>
            <rect x="20" y="44" width="150" height="12" rx="4" fill={t.ink} fillOpacity="0.8" />
            {[70, 86, 102, 118].map((y, i) => (
              <rect key={y} x="20" y={y} width={[250, 220, 240, 160][i]} height="7" rx="3.5" fill={t.ink} fillOpacity="0.25" />
            ))}
            <rect x="20" y="138" width="260" height="70" rx="8" fill={t.soft} />
            <rect x="32" y="150" width="70" height="46" rx="6" fill={t.c} fillOpacity="0.7" />
            <rect x="112" y="154" width="140" height="7" rx="3.5" fill={t.ink} fillOpacity="0.35" />
            <rect x="112" y="170" width="110" height="7" rx="3.5" fill={t.ink} fillOpacity="0.25" />
            <rect x="174" y="84" width="3" height="22" fill={t.b} />
            <rect x="166" y="70" width="44" height="14" rx="4" fill={t.b} />
            <rect x="96" y="114" width="3" height="20" fill={t.a} />
            <rect x="88" y="100" width="38" height="14" rx="4" fill={t.a} />
          </Window>
          <g transform="translate(286 196)">
            <rect width="90" height="110" rx="10" fill={t.panel} stroke={t.a} strokeWidth="2" />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(12 ${14 + i * 32})`}>
                <circle cx="9" cy="9" r="9" fill={[t.a, t.b, t.c][i]} />
                <rect x="24" y="2" width="40" height="5" rx="2.5" fill={t.ink} fillOpacity="0.45" />
                <rect x="24" y="12" width="28" height="4" rx="2" fill={t.ink} fillOpacity="0.2" />
              </g>
            ))}
          </g>
        </>
      )}

      {theme === 'ledger' && (
        <>
          <g transform="translate(50 70) rotate(-8)">
            <rect width="200" height="122" rx="16" fill={t.a} />
            <rect x="18" y="24" width="34" height="24" rx="5" fill={t.b} />
            <rect x="18" y="82" width="120" height="9" rx="4.5" fill={t.panel} fillOpacity="0.85" />
            <rect x="18" y="98" width="70" height="7" rx="3.5" fill={t.panel} fillOpacity="0.5" />
            <circle cx="160" cy="36" r="14" fill={t.panel} fillOpacity="0.35" />
            <circle cx="176" cy="36" r="14" fill={t.panel} fillOpacity="0.55" />
          </g>
          <Window t={t} x={150} y={150} w={210} h={180}>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(14 ${40 + i * 33})`}>
                <circle cx="11" cy="11" r="11" fill={i % 2 ? t.c : t.a} fillOpacity="0.85" />
                <rect x="30" y="4" width="80" height="6" rx="3" fill={t.ink} fillOpacity="0.5" />
                <rect x="30" y="14" width="50" height="5" rx="2.5" fill={t.ink} fillOpacity="0.2" />
                <rect x="140" y="6" width="40" height="9" rx="4.5" fill={i % 2 ? t.b : t.a} />
              </g>
            ))}
          </Window>
          <g transform="translate(40 230)">
            <rect width="96" height="96" rx="12" fill={t.panel} stroke={t.a} strokeWidth="2" />
            <path d="M22 66 L40 46 L56 56 L76 30" stroke={t.a} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="76" cy="30" r="6" fill={t.b} />
          </g>
        </>
      )}

      {theme === 'ai' && (
        <>
          <g stroke={t.a} strokeWidth="2.4" strokeDasharray="6 6">
            <path d="M120 110 C170 110 160 185 210 185" />
            <path d="M120 260 C170 260 160 185 210 185" />
            <path d="M290 185 C320 185 320 120 340 120" />
            <path d="M290 185 C320 185 320 250 340 250" />
          </g>
          {[
            [40, 80, t.a, 'PROMPT'],
            [40, 230, t.c, 'TOOLS'],
          ].map(([x, y, c, label]) => (
            <g key={label as string} transform={`translate(${x} ${y})`}>
              <rect width="84" height="60" rx="12" fill={t.panel} stroke={c as string} strokeWidth="2.4" />
              <rect x="12" y="12" width="20" height="20" rx="6" fill={c as string} />
              <rect x="12" y="40" width="56" height="6" rx="3" fill={t.ink} fillOpacity="0.35" />
            </g>
          ))}
          <g transform="translate(200 140)">
            <rect width="94" height="94" rx="22" fill={t.a} />
            <path d="M47 22 L52 40 L70 47 L52 54 L47 72 L42 54 L24 47 L42 40Z" fill={t.panel} />
            <circle cx="72" cy="24" r="6" fill={t.b} />
          </g>
          {[
            [330, 96, t.b],
            [330, 226, t.c],
          ].map(([x, y, c]) => (
            <g key={y as number} transform={`translate(${x} ${y})`}>
              <rect width="56" height="48" rx="10" fill={t.panel} stroke={c as string} strokeWidth="2.4" />
              <rect x="10" y="14" width="34" height="6" rx="3" fill={c as string} />
              <rect x="10" y="26" width="24" height="5" rx="2.5" fill={t.ink} fillOpacity="0.3" />
            </g>
          ))}
          <circle cx="330" cy="54" r="22" fill={t.b} fillOpacity="0.45" />
        </>
      )}

      {theme === 'terminal' && (
        <>
          <Window t={{ ...t, panel: t.panel }} x={34} y={52} w={320} h={230}>
            {[
              ['$', 140, t.a],
              ['›', 210, t.c],
              ['›', 170, t.c],
              ['✓', 120, t.a],
              ['✓', 190, t.a],
              ['↗', 230, t.b],
            ].map(([glyph, w, c], i) => (
              <g key={i} transform={`translate(18 ${46 + i * 26})`}>
                <text x="0" y="10" fill={c as string} fontSize="13" fontFamily="monospace">
                  {glyph as string}
                </text>
                <rect x="18" y="2" width={w as number} height="8" rx="4" fill={i === 5 ? t.b : t.ink} fillOpacity={i === 5 ? 0.9 : 0.35} />
              </g>
            ))}
            <rect x="36" y="202" width="10" height="14" fill={t.b} />
          </Window>
          <g transform="translate(262 222)">
            <path d="M50 4 L92 28 L92 76 L50 100 L8 76 L8 28Z" fill={t.c} stroke={t.ink} strokeOpacity="0.3" strokeWidth="2" />
            <circle cx="50" cy="52" r="16" stroke={t.panel} strokeWidth="4" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="50"
                y1="52"
                x2={(50 + Math.cos((deg * Math.PI) / 180) * 28).toFixed(2)}
                y2={(52 + Math.sin((deg * Math.PI) / 180) * 28).toFixed(2)}
                stroke={t.panel}
                strokeWidth="3"
              />
            ))}
          </g>
        </>
      )}
    </svg>
  )
}

export function ProjectArtwork({
  cover,
  theme,
  variant,
  className,
}: {
  cover: Img | null
  theme: ArtTheme
  variant: 'halftone' | 'color'
  className?: string
}) {
  const gridId = `art-grid-${useId().replace(/:/g, '')}`
  const halftone = variant === 'halftone'
  const dots = halftone ? (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-40 mix-blend-screen"
      style={{ backgroundImage: 'radial-gradient(#EFEFEF 1px, transparent 1px)', backgroundSize: '4px 4px' }}
    />
  ) : null

  if (cover) {
    return (
      <div className={cn('relative h-full w-full overflow-hidden bg-[#EFEFEF]', className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover.url}
          alt={cover.alt}
          draggable={false}
          className={cn('h-full w-full object-cover', halftone && 'contrast-125 grayscale')}
        />
        {halftone && <div aria-hidden="true" className="absolute inset-0 bg-[#2D6DC4] mix-blend-screen" />}
        {dots}
      </div>
    )
  }

  return (
    <div className={cn('relative h-full w-full overflow-hidden', className)}>
      <ThemeArt theme={theme} t={halftone ? HALFTONE : COLOR[theme]} gridId={gridId} />
      {dots}
    </div>
  )
}
