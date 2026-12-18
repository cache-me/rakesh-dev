import type { Project } from '@/lib/content/types'
import { cn } from '@/lib/utils'
import { ProjectArtwork } from './ProjectArtwork'

function buildStampPath(width = 900, height = 1120, r = 14, cols = 14, rows = 17) {
  const stepX = (width - 94) / (cols - 1)
  const stepY = (height - 96) / (rows - 1)
  const d = ['M 0 0']
  for (let i = 0; i < cols; i++) {
    const x = 47 + i * stepX
    d.push(`L ${(x - r).toFixed(2)} 0`, `A ${r} ${r} 0 0 0 ${(x + r).toFixed(2)} 0`)
  }
  d.push(`L ${width} 0`)
  for (let i = 0; i < rows; i++) {
    const y = 48 + i * stepY
    d.push(`L ${width} ${(y - r).toFixed(2)}`, `A ${r} ${r} 0 0 0 ${width} ${(y + r).toFixed(2)}`)
  }
  d.push(`L ${width} ${height}`)
  for (let i = cols - 1; i >= 0; i--) {
    const x = 47 + i * stepX
    d.push(`L ${(x + r).toFixed(2)} ${height}`, `A ${r} ${r} 0 0 0 ${(x - r).toFixed(2)} ${height}`)
  }
  d.push(`L 0 ${height}`)
  for (let i = rows - 1; i >= 0; i--) {
    const y = 48 + i * stepY
    d.push(`L 0 ${(y + r).toFixed(2)}`, `A ${r} ${r} 0 0 0 0 ${(y - r).toFixed(2)}`)
  }
  d.push('Z')
  return d.join(' ')
}

const STAMP_PATH = buildStampPath()

export function StampCard({ project, hovered }: { project: Project; hovered: boolean }) {
  const titleSize =
    project.title.length >= 16 ? 'text-[9.1cqw]' : project.title.length >= 10 ? 'text-[11cqw]' : 'text-[15.2cqw]'
  const category = project.category.startsWith('[') ? project.category : `[ ${project.category} ]`

  return (
    <div style={{ containerType: 'inline-size' }} className="relative h-full w-full select-none">
      <svg
        viewBox="0 0 900 1120"
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 h-full w-full transition-all duration-300',
          hovered ? 'drop-shadow-[0_18px_38px_rgba(21,21,21,0.22)]' : 'drop-shadow-[0_12px_28px_rgba(21,21,21,0.14)]',
        )}
      >
        <path d={STAMP_PATH} fill="#FFFFFF" />
      </svg>
      <div className="relative z-10 flex h-full w-full flex-col px-[6.8%] pb-[6.4%] pt-[6.2%]">
        <div className="relative aspect-[778/688] w-full overflow-hidden bg-[#EFEFEF]">
          <div className={cn('absolute inset-0 transition-opacity duration-300', hovered ? 'opacity-0' : 'opacity-100')}>
            <ProjectArtwork cover={project.cover} theme={project.artTheme} variant="halftone" />
          </div>
          <div className={cn('absolute inset-0 transition-opacity duration-300', hovered ? 'opacity-100' : 'opacity-0')}>
            <ProjectArtwork cover={project.cover} theme={project.artTheme} variant="color" />
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-between pt-[4.8%] text-left text-[#2D6DC4]">
          <h3 className={cn('font-writer whitespace-nowrap leading-[0.96] tracking-[-0.045em]', titleSize)}>{project.title}</h3>
          <div className="flex items-end justify-between gap-[2cqw]">
            <div className="flex min-w-0 flex-col leading-[1.15]">
              <span className="truncate text-[4.1cqw] font-medium tracking-[-0.01em] text-[#2D6DC4]/95">{project.subtitle}</span>
              <span className="font-mori mt-[0.5cqw] truncate text-[3.35cqw] uppercase tracking-[0.03em] text-[#2D6DC4]">
                {category}
              </span>
            </div>
            <span className="font-mori-semibold shrink-0 text-[11cqw] tabular-nums leading-[0.82] tracking-[-0.03em] text-[#2D6DC4]">
              {project.duration}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
