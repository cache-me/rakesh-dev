import { NextResponse } from 'next/server'

import { askClaude } from '@/lib/ai/claude'
import { getSiteContent } from '@/lib/content'
import type { Project } from '@/lib/content/types'

export type ExplainAudience = 'recruiter' | 'cto' | 'engineer'

export interface ProjectExplanation {
  audience: ExplainAudience
  text: string
  source: 'claude' | 'template'
}

const AUDIENCE_BRIEF: Record<ExplainAudience, string> = {
  recruiter:
    'a non-technical recruiter. Use plain language, no jargon. Focus on what was built, who it helped, measurable results, and what it says about Rakesh as a hire.',
  cto:
    'a CTO / engineering leader. Focus on business impact, architecture choices, trade-offs, scalability, reliability, and ownership.',
  engineer:
    'a senior software engineer. Go technical: stack, data flow, key design decisions, interesting implementation details, and lessons learned.',
}

const cache = new Map<string, ProjectExplanation>()

function templateExplanation(p: Project, audience: ExplainAudience): string {
  const metrics = p.metrics.map((m) => `${m.value} ${m.label}`).join(', ')
  if (audience === 'recruiter') {
    return `${p.title} is ${p.summary} Rakesh worked as ${p.role || 'the lead engineer'}${p.client ? ` for ${p.client}` : ''}.${metrics ? ` Results: ${metrics}.` : ''}`
  }
  if (audience === 'cto') {
    const decision = p.decisions[0]
    return `${p.problemStatement || p.summary}${decision ? ` Key decision: ${decision.title} — ${decision.rationale}` : ''}${p.outcome ? ` Outcome: ${p.outcome}` : ''}`
  }
  const flow = p.flow.map((f) => f.title).join(' → ')
  return `Stack: ${p.techStack.join(', ')}.${flow ? ` Request flow: ${flow}.` : ''}${p.decisions[0] ? ` ${p.decisions[0].solution}` : ''}`
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { slug?: string; audience?: ExplainAudience }
    const audience: ExplainAudience = body.audience && body.audience in AUDIENCE_BRIEF ? body.audience : 'recruiter'
    const { projects } = await getSiteContent()
    const project = projects.find((p) => p.slug === body.slug)
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    const cacheKey = `${project.slug}:${audience}`
    const hit = cache.get(cacheKey)
    if (hit) return NextResponse.json(hit)

    const facts = {
      title: project.title,
      subtitle: project.subtitle,
      summary: project.summary,
      role: project.role,
      client: project.client,
      platform: project.platform,
      year: project.year,
      scope: project.scope,
      techStack: project.techStack,
      metrics: project.metrics,
      problemStatement: project.problemStatement,
      outcome: project.outcome,
      flow: project.flow,
      decisions: project.decisions,
      reflection: project.reflection,
    }

    const text = await askClaude({
      maxTokens: 1000,
      system: `You explain one of Rakesh Swain's portfolio projects to ${AUDIENCE_BRIEF[audience]} Use ONLY the facts provided; never invent numbers or details. Write 90-140 words: a one-line hook, then 3 short bullet points starting with "• ". Plain text, no markdown headings.`,
      messages: [{ role: 'user', content: JSON.stringify(facts) }],
    })

    const result: ProjectExplanation = text
      ? { audience, text, source: 'claude' }
      : { audience, text: templateExplanation(project, audience), source: 'template' }
    if (result.source === 'claude') cache.set(cacheKey, result)
    return NextResponse.json(result)
  } catch (error) {
    console.error('[explain-project] Unexpected error:', error)
    return NextResponse.json({ error: 'Could not explain this project right now.' }, { status: 500 })
  }
}
