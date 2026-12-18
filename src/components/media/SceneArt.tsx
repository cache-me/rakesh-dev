import type { Photo, Scene } from '@/lib/content/types'
import { cn } from '@/lib/utils'

const SKIES: Record<Scene, [string, string]> = {
  mountain: ['#8EC0E8', '#F6E7CF'],
  sunset: ['#F59E6B', '#FBD8A0'],
  code: ['#1E2433', '#2B3550'],
  desk: ['#E9DCC7', '#F7EFE2'],
  city: ['#2C3E6B', '#E9967A'],
  ocean: ['#7FC4E8', '#E8F4F8'],
  forest: ['#A8D5BA', '#EEF5E9'],
  night: ['#0F1730', '#2D3F73'],
  coffee: ['#C89F7A', '#F2E3CF'],
  keyboard: ['#D9DEE8', '#F4F6FA'],
}

function SceneSvg({ scene }: { scene: Scene }) {
  const [top, bottom] = SKIES[scene]
  const id = `sky-${scene}`
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${id})`} />
      {scene === 'mountain' && (
        <>
          <circle cx="300" cy="120" r="34" fill="#FFF6DA" opacity="0.9" />
          <path d="M0 330 L90 210 L150 270 L240 150 L330 260 L400 200 L400 500 L0 500Z" fill="#5C7FA8" />
          <path d="M240 150 L270 190 L255 186 L240 205 L225 186 L210 192Z" fill="#FFFFFF" />
          <path d="M0 390 L110 300 L200 360 L300 290 L400 350 L400 500 L0 500Z" fill="#2F5577" />
          <path d="M0 450 L400 420 L400 500 L0 500Z" fill="#1E3A52" />
          <g stroke="#FAD13B" strokeWidth="2">
            <path d="M60 300 L180 250" />
          </g>
          {[70, 95, 120, 145, 170].map((x, i) => (
            <rect key={x} x={x} y={296 - i * 10} width="10" height="12" fill={['#E74C3C', '#FAD13B', '#2D6DC4', '#FFFFFF', '#3FB950'][i]} />
          ))}
        </>
      )}
      {scene === 'sunset' && (
        <>
          <circle cx="200" cy="300" r="70" fill="#FFE29A" />
          <path d="M0 320 L400 320 L400 500 L0 500Z" fill="#5A4E7C" />
          {[340, 365, 390, 420].map((y, i) => (
            <rect key={y} x={120 - i * 20} y={y} width={160 + i * 40} height="4" rx="2" fill="#FFE29A" opacity={0.7 - i * 0.15} />
          ))}
          <path d="M150 320 q8 -40 16 0" fill="#2A2340" />
          <circle cx="158" cy="272" r="7" fill="#2A2340" />
        </>
      )}
      {scene === 'code' && (
        <>
          <rect x="40" y="70" width="320" height="300" rx="14" fill="#151B28" stroke="#3A4566" />
          <circle cx="62" cy="92" r="5" fill="#FF6B6B" />
          <circle cx="80" cy="92" r="5" fill="#FAD13B" />
          <circle cx="98" cy="92" r="5" fill="#3FB950" />
          {[
            [70, 130, 120, '#C792EA'],
            [70, 155, 200, '#82AAFF'],
            [90, 180, 150, '#C3E88D'],
            [90, 205, 210, '#FAD13B'],
            [110, 230, 120, '#F78C6C'],
            [90, 255, 170, '#82AAFF'],
            [70, 280, 90, '#C792EA'],
            [70, 305, 230, '#5C6A8A'],
            [70, 330, 140, '#C3E88D'],
          ].map(([x, y, w, c]) => (
            <rect key={`${x}-${y}`} x={x as number} y={y as number} width={w as number} height="10" rx="5" fill={c as string} />
          ))}
          <rect x="216" y="328" width="4" height="16" fill="#FAD13B" />
          <rect x="70" y="400" width="260" height="40" rx="10" fill="#2D6DC4" opacity="0.6" />
        </>
      )}
      {scene === 'desk' && (
        <>
          <rect x="0" y="360" width="400" height="140" fill="#A57B52" />
          <rect x="70" y="150" width="260" height="170" rx="10" fill="#151515" />
          <rect x="82" y="162" width="236" height="146" rx="4" fill="#2D6DC4" />
          <rect x="96" y="180" width="120" height="8" rx="4" fill="#FAD13B" />
          <rect x="96" y="198" width="180" height="8" rx="4" fill="#FEFCF4" opacity="0.7" />
          <rect x="96" y="216" width="150" height="8" rx="4" fill="#FEFCF4" opacity="0.5" />
          <rect x="185" y="320" width="30" height="40" fill="#2B2B2B" />
          <rect x="120" y="372" width="160" height="26" rx="5" fill="#E8E2D6" />
          <rect x="300" y="340" width="34" height="40" rx="6" fill="#FEFCF4" />
          <path d="M334 350 q16 6 0 18" stroke="#FEFCF4" strokeWidth="5" fill="none" />
          <path d="M40 360 q10 -60 30 -80 q-5 40 -10 80Z" fill="#3FB950" />
        </>
      )}
      {scene === 'city' && (
        <>
          <circle cx="300" cy="140" r="40" fill="#FFD3A5" opacity="0.85" />
          {[
            [20, 260, 50],
            [75, 200, 60],
            [140, 240, 45],
            [190, 170, 70],
            [265, 230, 55],
            [325, 190, 60],
          ].map(([x, y, w]) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height={500 - y} fill="#1B2747" />
              {Array.from({ length: 6 }, (_, r) =>
                Array.from({ length: 3 }, (_, c) => (
                  <rect
                    key={`${r}-${c}`}
                    x={x + 8 + c * (w / 3.4)}
                    y={y + 14 + r * 28}
                    width="7"
                    height="10"
                    fill="#FAD13B"
                    opacity={(r + c + x) % 3 === 0 ? 0.9 : 0.25}
                  />
                )),
              )}
            </g>
          ))}
        </>
      )}
      {scene === 'ocean' && (
        <>
          <circle cx="110" cy="130" r="36" fill="#FFF3C4" />
          <path d="M0 290 L400 290 L400 500 L0 500Z" fill="#2D6DC4" opacity="0.75" />
          {[310, 340, 375, 415].map((y, i) => (
            <path key={y} d={`M0 ${y} q50 -14 100 0 t100 0 t100 0 t100 0`} stroke="#FEFCF4" strokeWidth="3" fill="none" opacity={0.7 - i * 0.12} />
          ))}
          <path d="M0 440 q200 -50 400 0 L400 500 L0 500Z" fill="#F3DDB3" />
        </>
      )}
      {scene === 'forest' && (
        <>
          {[30, 95, 160, 225, 290, 350].map((x, i) => (
            <g key={x}>
              <rect x={x + 18} y={330 + (i % 2) * 20} width="10" height="80" fill="#6B4A2F" />
              <path d={`M${x} ${350 + (i % 2) * 20} L${x + 23} ${190 + (i % 3) * 25} L${x + 46} ${350 + (i % 2) * 20}Z`} fill={i % 2 ? '#2F6B4F' : '#3F8A63'} />
            </g>
          ))}
          <path d="M0 420 L400 400 L400 500 L0 500Z" fill="#7BA05B" />
          <path d="M170 500 q20 -60 60 -100" stroke="#E8D9B5" strokeWidth="16" fill="none" />
        </>
      )}
      {scene === 'night' && (
        <>
          {Array.from({ length: 28 }, (_, i) => (
            <circle key={i} cx={(i * 137) % 400} cy={(i * 71) % 260} r={i % 4 === 0 ? 2 : 1} fill="#FEFCF4" opacity="0.8" />
          ))}
          <circle cx="310" cy="100" r="26" fill="#FEFCF4" />
          <circle cx="322" cy="92" r="24" fill="#0F1730" />
          <rect x="60" y="250" width="280" height="170" rx="10" fill="#151515" stroke="#3A4566" />
          <rect x="74" y="264" width="252" height="130" fill="#0B1220" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="88" y={280 + i * 20} width={80 + ((i * 53) % 120)} height="7" rx="3" fill={i === 4 ? '#3FB950' : '#82AAFF'} opacity="0.85" />
          ))}
          <path d="M0 440 L400 440 L400 500 L0 500Z" fill="#0A0F20" />
        </>
      )}
      {scene === 'coffee' && (
        <>
          <ellipse cx="200" cy="380" rx="150" ry="40" fill="#8A6648" />
          <path d="M120 230 L280 230 L265 380 L135 380Z" fill="#FEFCF4" />
          <path d="M280 260 q50 10 30 60 q-10 20 -40 20" stroke="#FEFCF4" strokeWidth="14" fill="none" />
          <ellipse cx="200" cy="232" rx="80" ry="14" fill="#6B4226" />
          <path d="M190 220 q-14 -40 6 -70 M215 222 q-12 -36 6 -60" stroke="#FEFCF4" strokeWidth="4" fill="none" opacity="0.7" />
          <rect x="165" y="290" width="70" height="28" rx="4" fill="#2D6DC4" />
          <text x="200" y="309" fill="#FEFCF4" fontSize="14" fontFamily="monospace" textAnchor="middle">{'{ }'}</text>
        </>
      )}
      {scene === 'keyboard' && (
        <>
          <rect x="30" y="200" width="340" height="150" rx="16" fill="#2B2F3A" />
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => (
              <rect
                key={`${r}-${c}`}
                x={46 + c * 31}
                y={216 + r * 31}
                width="25"
                height="25"
                rx="5"
                fill={(r === 1 && c === 4) || (r === 3 && c === 8) ? '#FAD13B' : r === 0 && c < 2 ? '#2D6DC4' : '#E9ECF2'}
              />
            )),
          )}
          <rect x="110" y="309" width="150" height="25" rx="5" fill="#E9ECF2" />
        </>
      )}
    </svg>
  )
}

export function PhotoView({
  photo,
  className,
  imgClassName,
  sizes,
}: {
  photo: Photo
  className?: string
  imgClassName?: string
  sizes?: string
}) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      {photo.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.image.url}
          alt={photo.image.alt || photo.caption}
          sizes={sizes}
          draggable={false}
          className={cn('h-full w-full object-cover', imgClassName)}
        />
      ) : (
        <div role="img" aria-label={photo.caption} className="h-full w-full">
          <SceneSvg scene={photo.scene} />
        </div>
      )}
    </div>
  )
}
