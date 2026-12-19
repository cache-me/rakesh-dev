'use client'

import { useState } from 'react'

import { cn } from '@/lib/utils'

interface ArchNode {
  id: string
  label: string
  layer: string
  tech: string
  latency: string
  decision: string
  tradeoff: string
}

function buildNodes(title: string, techStack: string[]): ArchNode[] {
  const stack = techStack.length > 0 ? techStack : ['Next.js', 'Node.js', 'PostgreSQL', 'Redis', 'Docker']
  return [
    {
      id: 'client',
      label: 'Client / Edge UI',
      layer: 'PRESENTATION',
      tech: stack[0] || 'Next.js + React',
      latency: '~25ms TTFB',
      decision: `Built ${title}'s interface with server-rendered routes, optimistic UI updates, and strict bundle splitting so first interaction stays instant.`,
      tradeoff: 'Chose SSR + targeted client islands over a pure SPA to balance SEO, initial load speed, and rich interactivity.',
    },
    {
      id: 'api',
      label: 'API Gateway & Auth',
      layer: 'APPLICATION',
      tech: stack[1] || 'Node.js / TypeScript',
      latency: '~40ms p95',
      decision: 'Structured stateless handlers with schema validation, rate limiting, and idempotency keys for safe retries.',
      tradeoff: 'Kept a modular monolith API instead of premature microservices to ship faster with simpler observability.',
    },
    {
      id: 'queue',
      label: 'Async Jobs & Cache',
      layer: 'PERFORMANCE',
      tech: stack[3] || 'Redis / Worker Queue',
      latency: '< 5ms cache hit',
      decision: 'Offloaded heavy computation, webhooks, and notifications to background workers with exponential backoff.',
      tradeoff: 'Accepted eventual consistency on non-critical analytics in exchange for sub-50ms user-facing writes.',
    },
    {
      id: 'db',
      label: 'Primary Datastore',
      layer: 'PERSISTENCE',
      tech: stack[2] || 'PostgreSQL',
      latency: '~12ms indexed read',
      decision: 'Normalized relational schema with composite indexes, connection pooling, and zero-downtime migrations.',
      tradeoff: 'Prioritized strong ACID guarantees and predictable SQL query plans over schemaless flexibility.',
    },
  ]
}

export function ArchitectureDiagram({ title, techStack }: { title: string; techStack: string[] }) {
  const nodes = buildNodes(title, techStack)
  const [selectedId, setSelectedId] = useState(nodes[0].id)
  const active = nodes.find((n) => n.id === selectedId) ?? nodes[0]

  return (
    <div className="rounded-2xl border border-[#2D6DC4]/20 bg-[#F1EFED]/60 p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
          [ INTERACTIVE SYSTEM ARCHITECTURE · CLICK ANY NODE ]
        </p>
        <span className="font-mono-code rounded-full bg-[#2D6DC4]/10 px-3 py-1 text-[10px] text-[#2D6DC4]">
          {active.latency}
        </span>
      </div>

      {/* Node flow */}
      <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-7">
        {nodes.map((node, idx) => {
          const isSelected = node.id === active.id
          return (
            <div key={node.id} className="contents">
              <button
                type="button"
                onClick={() => setSelectedId(node.id)}
                className={cn(
                  'cursor-pointer rounded-xl border p-4 text-left transition-all md:col-span-1',
                  idx === 0 && 'md:col-span-1',
                  isSelected
                    ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4] shadow-md'
                    : 'border-[#9BA1A5]/30 bg-[#FEFCF4] text-[#151515] hover:border-[#2D6DC4]',
                )}
              >
                <p className={cn('font-mono-code text-[9px] uppercase tracking-[0.08em]', isSelected ? 'text-[#FAD13B]' : 'text-[#9BA1A5]')}>
                  {node.layer}
                </p>
                <p className="font-mori-semibold mt-1 text-xs">{node.label}</p>
                <p className={cn('font-mono-code mt-1 truncate text-[10px]', isSelected ? 'text-[#FEFCF4]/80' : 'text-[#2D6DC4]')}>
                  {node.tech}
                </p>
              </button>
              {idx < nodes.length - 1 && (
                <div aria-hidden="true" className="hidden text-center font-mono text-sm text-[#2D6DC4]/60 md:block">
                  ───▶
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Selected node details */}
      <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-5 md:grid-cols-2">
        <div>
          <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#2D6DC4]">ENGINEERING DECISION</p>
          <p className="font-mori mt-1.5 text-sm leading-relaxed text-[#151515]/85">{active.decision}</p>
        </div>
        <div>
          <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">SCALING TRADEOFF</p>
          <p className="font-mori mt-1.5 text-sm leading-relaxed text-[#151515]/85">{active.tradeoff}</p>
        </div>
      </div>
    </div>
  )
}
