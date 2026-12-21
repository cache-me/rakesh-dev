import { NextResponse } from 'next/server'

import { getEducationContent, getExperienceContent, getSiteContent } from '@/lib/content'

export interface JdMatchResult {
  score: number
  verdict: string
  summary: string
  matchedSkills: string[]
  missingOrGrowSkills: string[]
  relevantProjects: { title: string; slug: string; reason: string }[]
  talkingPoints: string[]
  source: 'claude' | 'rag-engine'
}

const KNOWN_SKILLS = [
  'TypeScript',
  'JavaScript',
  'React',
  'Next.js',
  'Node.js',
  'PostgreSQL',
  'Postgres',
  'Docker',
  'Kubernetes',
  'AWS',
  'Redis',
  'GraphQL',
  'REST',
  'Tailwind',
  'Python',
  'Go',
  'CI/CD',
  'Microservices',
  'System Design',
  'Distributed Systems',
  'AI',
  'LLM',
  'RAG',
  'SQL',
  'Git',
  'Linux',
  'WebSockets',
  'Queues',
  'Kafka',
  'MongoDB',
  'Prisma',
  'Payload',
  'Full-Stack',
  'Frontend',
  'Backend',
]

function buildFallbackAnalysis(
  jd: string,
  projects: { title: string; slug: string; summary: string; techStack: string[] }[],
  experiences: { role: string; company: string; summary: string; techStack: string[] }[],
): JdMatchResult {
  const lower = jd.toLowerCase()
  const portfolioSkills = new Set<string>()
  for (const p of projects) p.techStack.forEach((t) => portfolioSkills.add(t.toLowerCase()))
  for (const e of experiences) e.techStack.forEach((t) => portfolioSkills.add(t.toLowerCase()))
  ;['typescript', 'javascript', 'react', 'next.js', 'node.js', 'nestjs', 'express.js', 'mongodb', 'prisma', 'tailwind', 'shadcn/ui', 'trpc', 'ts-rest', 'rest', 'git', 'github', 'full-stack', 'frontend', 'backend', 'mern'].forEach((s) =>
    portfolioSkills.add(s),
  )

  const jdMentioned = KNOWN_SKILLS.filter((skill) => lower.includes(skill.toLowerCase()))
  const matchedSkills = jdMentioned.filter((skill) =>
    Array.from(portfolioSkills).some((ps) => ps.includes(skill.toLowerCase()) || skill.toLowerCase().includes(ps)),
  )
  const missingOrGrowSkills = jdMentioned.filter((s) => !matchedSkills.includes(s)).slice(0, 4)

  const scoredProjects = projects
    .map((p) => {
      const hay = `${p.title} ${p.summary} ${p.techStack.join(' ')}`.toLowerCase()
      const hits = jdMentioned.filter((s) => hay.includes(s.toLowerCase()))
      return { p, hits }
    })
    .sort((a, b) => b.hits.length - a.hits.length)
    .slice(0, 3)

  const ratio = jdMentioned.length > 0 ? matchedSkills.length / jdMentioned.length : 0.78
  const score = Math.min(96, Math.max(62, Math.round(58 + ratio * 36)))
  const verdict = score >= 85 ? 'Strong Match' : score >= 74 ? 'Great Fit' : 'Good Potential Fit'

  return {
    score,
    verdict,
    summary:
      matchedSkills.length > 0
        ? `Rakesh Swain matches ${matchedSkills.length} of ${jdMentioned.length} key technical requirements (${matchedSkills.slice(0, 5).join(', ')}) with proven end-to-end production delivery.`
        : 'Rakesh Swain is a Software Developer at Prodios Lab building e-governance platforms (Apuni Sarkar, UCC Uttarakhand, ITDA) with React, Next.js, NestJS and type-safe APIs — aligning well with full-stack product roles.',
    matchedSkills: matchedSkills.length > 0 ? matchedSkills : ['TypeScript', 'React', 'Next.js', 'NestJS', 'Node.js', 'tRPC'],
    missingOrGrowSkills,
    relevantProjects: scoredProjects.map(({ p, hits }) => ({
      title: p.title,
      slug: p.slug,
      reason:
        hits.length > 0
          ? `Directly demonstrates ${hits.slice(0, 3).join(', ')} in production.`
          : p.summary.slice(0, 110) + (p.summary.length > 110 ? '…' : ''),
    })),
    talkingPoints: [
      `Ask about ${scoredProjects[0]?.p.title ?? 'Apuni Sarkar'}: how Rakesh built the end-to-end data flow, APIs, and UI for citizens.`,
      `Discuss production reliability: secure authentication, payment gateway integration, and type-safe APIs across ${experiences[0]?.company ?? 'recent roles'}.`,
      missingOrGrowSkills.length > 0
        ? `Explore ramp-up speed on ${missingOrGrowSkills.slice(0, 2).join(' & ')} given his strong fundamentals in ${matchedSkills.slice(0, 2).join(' and ') || 'full-stack TypeScript'}.`
        : 'Dive into system design tradeoffs and how he balances shipping velocity with clean architecture.',
    ],
    source: 'rag-engine',
  }
}

function parseClaudeJson(text: string): Omit<JdMatchResult, 'source'> | null {
  const unfenced = text.replace(/```(?:json)?/gi, '')
  const start = unfenced.indexOf('{')
  const end = unfenced.lastIndexOf('}')
  if (start === -1 || end <= start) return null
  try {
    const raw = JSON.parse(unfenced.slice(start, end + 1)) as Partial<JdMatchResult>
    const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
    return {
      score: Math.max(0, Math.min(100, Math.round(Number(raw.score) || 0))),
      verdict: String(raw.verdict ?? 'Match'),
      summary: String(raw.summary ?? ''),
      matchedSkills: strings(raw.matchedSkills),
      missingOrGrowSkills: strings(raw.missingOrGrowSkills),
      relevantProjects: Array.isArray(raw.relevantProjects)
        ? raw.relevantProjects
            .filter((p) => p && typeof p.slug === 'string')
            .slice(0, 3)
            .map((p) => ({ title: String(p.title ?? p.slug), slug: p.slug, reason: String(p.reason ?? '') }))
        : [],
      talkingPoints: strings(raw.talkingPoints).slice(0, 3),
    }
  } catch {
    return null
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { jd?: string }
    const jd = (body.jd ?? '').trim()
    if (jd.length < 30) {
      return NextResponse.json({ error: 'Please paste a job description (at least 30 characters).' }, { status: 400 })
    }

    const [{ profile, projects }, experiences, education] = await Promise.all([
      getSiteContent(),
      getExperienceContent(),
      getEducationContent(),
    ])

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (apiKey) {
      const FALLBACK_MODEL = 'claude-sonnet-5-5'
      const model = process.env.ANTHROPIC_MODEL || FALLBACK_MODEL
      const candidateContext = JSON.stringify({
        name: profile.name,
        role: profile.role,
        bio: profile.bio,
        projects: projects.map((p) => ({ title: p.title, slug: p.slug, summary: p.summary, techStack: p.techStack })),
        experiences: experiences.map((e) => ({
          role: e.role,
          company: e.company,
          period: e.period,
          summary: e.summary,
          techStack: e.techStack,
        })),
        education: education.map((ed) => ({ degree: ed.degree, institution: ed.institution, period: ed.period })),
      })

      const callClaude = (modelToUse: string) =>
        fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: modelToUse,
          max_tokens: 2500,
          system:
            'You are a technical recruiter assistant evaluating candidate Rakesh Swain against a Job Description. Return ONLY valid JSON with keys: score (integer 0-100), verdict (string), summary (2 sentences), matchedSkills (string[]), missingOrGrowSkills (string[]), relevantProjects ({title, slug, reason}[] max 3 using exact slugs from candidate context), talkingPoints (string[] exactly 3).',
          messages: [
            {
              role: 'user',
              content: `Candidate:\n${candidateContext}\n\nJob Description:\n${jd.slice(0, 5000)}`,
            },
          ],
        }),
        })

      let res = await callClaude(model)
      if (!res.ok && res.status === 404 && model !== FALLBACK_MODEL) {
        console.error('[jd-match] Anthropic model not found, retrying with fallback model:', model, '->', FALLBACK_MODEL)
        await res.text().catch(() => '')
        res = await callClaude(FALLBACK_MODEL)
      }
      if (!res.ok) {
        console.error('[jd-match] Anthropic API error:', res.status)
      }

      if (res.ok) {
        const data = (await res.json()) as { content?: { type: string; text?: string }[]; stop_reason?: string }
        const text = (data.content ?? [])
          .filter((c) => c.type === 'text' && c.text)
          .map((c) => c.text)
          .join('\n')
        const parsed = parseClaudeJson(text)
        if (parsed) {
          return NextResponse.json({ ...parsed, source: 'claude' satisfies JdMatchResult['source'] })
        }
        console.error('[jd-match] Could not parse Claude JSON, stop_reason:', data.stop_reason, text.slice(0, 300))
      }
    }

    const fallback = buildFallbackAnalysis(jd, projects, experiences)
    return NextResponse.json(fallback)
  } catch (error) {
    console.error('[jd-match] Unexpected error:', error)
    return NextResponse.json({ error: 'Could not analyze job description right now.' }, { status: 500 })
  }
}
