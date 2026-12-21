import { NextResponse } from 'next/server'

import { getSiteContent } from '@/lib/content'

export interface JdResumeResult {
  headline: string
  summary: string
  skills: string[]
  bullets: { project: string; text: string }[]
  source: 'claude' | 'template'
}

const FALLBACK_MODEL = 'claude-sonnet-5-5'

function buildTemplateResume(
  jd: string,
  projects: { title: string; slug: string; summary: string; techStack: string[] }[],
  profile: { name: string; role: string; bio: string },
): JdResumeResult {
  const lower = jd.toLowerCase()
  const scored = projects
    .map((p) => {
      const hay = `${p.title} ${p.summary} ${p.techStack.join(' ')}`.toLowerCase()
      const hits = p.techStack.filter((t) => lower.includes(t.toLowerCase()))
      return { p, hits }
    })
    .sort((a, b) => b.hits.length - a.hits.length)

  const skills = Array.from(new Set(scored.flatMap((s) => s.hits))).slice(0, 10)

  return {
    headline: `${profile.name} — ${profile.role}`,
    summary:
      skills.length > 0
        ? `${profile.name} is a full-stack engineer specializing in ${skills.slice(0, 4).join(', ')}. ${profile.bio}`
        : profile.bio,
    skills: skills.length > 0 ? skills : ['TypeScript', 'Next.js', 'React', 'Node.js', 'PostgreSQL'],
    bullets: scored.slice(0, 3).map(({ p, hits }) => ({
      project: p.title,
      text:
        hits.length > 0
          ? `${p.summary} Built with ${hits.join(', ')} — production focus on measurable performance and reliability.`
          : p.summary,
    })),
    source: 'template',
  }
}

function parseClaudeJson(text: string): Omit<JdResumeResult, 'source'> | null {
  const unfenced = text.replace(/```(?:json)?/gi, '')
  const start = unfenced.indexOf('{')
  const end = unfenced.lastIndexOf('}')
  if (start === -1 || end <= start) return null
  try {
    const raw = JSON.parse(unfenced.slice(start, end + 1)) as Partial<JdResumeResult>
    const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
    return {
      headline: String(raw.headline ?? ''),
      summary: String(raw.summary ?? ''),
      skills: strings(raw.skills).slice(0, 12),
      bullets: Array.isArray(raw.bullets)
        ? raw.bullets
            .filter((b) => b && typeof b.text === 'string')
            .slice(0, 4)
            .map((b) => ({ project: String(b.project ?? 'Project'), text: String(b.text) }))
        : [],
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

    const { profile, projects } = await getSiteContent()
    const apiKey = process.env.ANTHROPIC_API_KEY

    if (apiKey) {
      const model = process.env.ANTHROPIC_MODEL || FALLBACK_MODEL
      const context = JSON.stringify({
        name: profile.name,
        role: profile.role,
        bio: profile.bio,
        projects: projects.map((p) => ({ title: p.title, summary: p.summary, techStack: p.techStack })),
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
            max_tokens: 1800,
            system:
              'You write tailored resume content for candidate Rakesh Swain against a Job Description. Return ONLY valid JSON with keys: headline (string), summary (2-3 sentences tailored to the JD using only facts from candidate context), skills (string[] max 12, JD-relevant skills he demonstrably has), bullets (exactly 3 objects {project, text} — impact bullets rewritten to mirror JD keywords, using exact project titles).',
            messages: [{ role: 'user', content: `Candidate:\n${context}\n\nJob Description:\n${jd.slice(0, 5000)}` }],
          }),
        })

      let res = await callClaude(model)
      if (!res.ok && res.status === 404 && model !== FALLBACK_MODEL) {
        console.error('[jd-resume] model not found, retrying with fallback:', model)
        await res.text().catch(() => '')
        res = await callClaude(FALLBACK_MODEL)
      }

      if (res.ok) {
        const data = (await res.json()) as { content?: { type: string; text?: string }[] }
        const text = (data.content ?? [])
          .filter((c) => c.type === 'text' && c.text)
          .map((c) => c.text)
          .join('\n')
        const parsed = parseClaudeJson(text)
        if (parsed && parsed.summary) {
          return NextResponse.json({ ...parsed, source: 'claude' satisfies JdResumeResult['source'] })
        }
        console.error('[jd-resume] Could not parse Claude JSON:', text.slice(0, 200))
      } else {
        console.error('[jd-resume] Anthropic API error:', res.status)
      }
    }

    return NextResponse.json(buildTemplateResume(jd, projects, profile))
  } catch (error) {
    console.error('[jd-resume] Unexpected error:', error)
    return NextResponse.json(buildTemplateResumeFallback())
  }
}

function buildTemplateResumeFallback(): JdResumeResult {
  return {
    headline: 'Rakesh Swain — Full-Stack Developer',
    summary: 'Full-stack engineer focused on TypeScript, Next.js, Node.js and PostgreSQL with production AI/RAG experience.',
    skills: ['TypeScript', 'Next.js', 'React', 'Node.js', 'PostgreSQL', 'Docker'],
    bullets: [],
    source: 'template',
  }
}
