import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

import {
  DEFAULT_ABOUT,
  DEFAULT_BLOGS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_PLAYGROUND,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
} from './defaults'
import type {
  About,
  ArtTheme,
  BlogPost,
  EducationItem,
  ExperienceItem,
  Img,
  Photo,
  Playground,
  Profile,
  Project,
  Scene,
  SiteContent,
} from './types'

export type * from './types'

type Doc = Record<string, unknown>

const str = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value.trim() ? value : fallback

const list = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : [])

function img(value: unknown): Img | null {
  if (!value || typeof value !== 'object') return null
  const media = value as Doc
  if (typeof media.url !== 'string' || !media.url) return null
  return { url: media.url, alt: str(media.alt, '') }
}

function photoFrom(row: Doc | undefined, fallback: Photo): Photo {
  if (!row) return fallback
  return {
    image: img(row.image),
    caption: str(row.caption, fallback.caption),
    scene: fallback.scene,
  }
}

function photos(value: unknown, defaults: Photo[]): Photo[] {
  const rows = list<Doc>(value)
  if (!rows.length) return defaults
  const scenes: Scene[] = defaults.map((item) => item.scene)
  return rows.map((row, index) =>
    photoFrom(row, { image: null, caption: '', scene: scenes[index % scenes.length] ?? 'mountain' }),
  )
}

const getPayloadClient = cache(async () => getPayload({ config }))

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    const payload = await getPayloadClient()
    const [profileDoc, projectsResult] = await Promise.all([
      payload.findGlobal({ slug: 'site-profile', depth: 1 }) as unknown as Promise<Doc>,
      payload.find({ collection: 'projects', sort: 'order', limit: 50, depth: 1 }),
    ])

    const projects = (projectsResult.docs as unknown as Doc[]).map(mapProject)

    return {
      profile: mapProfile(profileDoc),
      projects: projects.length ? projects : DEFAULT_PROJECTS,
      isLiveCms: projects.length > 0,
    }
  } catch (error) {
    console.warn('[content] Payload unavailable, using defaults:', (error as Error).message)
    return { profile: DEFAULT_PROFILE, projects: DEFAULT_PROJECTS, isLiveCms: false }
  }
})

export const getAboutContent = cache(async (): Promise<About> => {
  try {
    const payload = await getPayloadClient()
    const doc = (await payload.findGlobal({ slug: 'about-page', depth: 1 })) as unknown as Doc
    return mapAbout(doc)
  } catch {
    return DEFAULT_ABOUT
  }
})

export const getPlaygroundContent = cache(async (): Promise<Playground> => {
  try {
    const payload = await getPayloadClient()
    const doc = (await payload.findGlobal({ slug: 'playground-page', depth: 1 })) as unknown as Doc
    return mapPlayground(doc)
  } catch {
    return DEFAULT_PLAYGROUND
  }
})

const BLOG_SCENES: Scene[] = ['code', 'desk', 'keyboard', 'night', 'coffee', 'city']

export const getBlogsContent = cache(async (): Promise<BlogPost[]> => {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({ collection: 'blogs', sort: 'order', limit: 50, depth: 1 })
    const docs = result.docs as unknown as Doc[]
    if (!docs.length) return DEFAULT_BLOGS
    return docs.map((doc, index) => ({
      id: str(doc.id, `blog-${index + 1}`),
      title: str(doc.title, 'Untitled Post'),
      slug: str(doc.slug, `post-${index + 1}`),
      excerpt: str(doc.excerpt, ''),
      category: str(doc.category, 'Engineering'),
      publishedAt: str(doc.publishedAt, '2026'),
      readTime: str(doc.readTime, '5 min read'),
      cover: img(doc.coverImage),
      scene: BLOG_SCENES[index % BLOG_SCENES.length],
      tags: list<Doc>(doc.tags)
        .map((t) => str(t.name, ''))
        .filter(Boolean),
      content: str(doc.content, ''),
      featured: Boolean(doc.featured),
    }))
  } catch {
    return DEFAULT_BLOGS
  }
})

export const getExperienceContent = cache(async (): Promise<ExperienceItem[]> => {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({ collection: 'experiences', sort: 'order', limit: 50, depth: 0 })
    const docs = result.docs as unknown as Doc[]
    if (!docs.length) return DEFAULT_EXPERIENCES
    return docs.map((doc, index) => {
      const rawType = str(doc.type, 'Full-time')
      const type: ExperienceItem['type'] =
        rawType === 'Contract' || rawType === 'Internship' || rawType === 'Freelance' ? rawType : 'Full-time'
      return {
        id: str(doc.id, `exp-${index + 1}`),
        role: str(doc.role, 'Software Engineer'),
        company: str(doc.company, ''),
        location: str(doc.location, 'Remote'),
        period: str(doc.period, ''),
        type,
        summary: str(doc.summary, ''),
        highlights: list<Doc>(doc.highlights)
          .map((h) => str(h.text, ''))
          .filter(Boolean),
        techStack: list<Doc>(doc.techStack)
          .map((t) => str(t.name, ''))
          .filter(Boolean),
        companyUrl: str(doc.companyUrl, ''),
      }
    })
  } catch {
    return DEFAULT_EXPERIENCES
  }
})

export const getEducationContent = cache(async (): Promise<EducationItem[]> => {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({ collection: 'education', sort: 'order', limit: 50, depth: 0 })
    const docs = result.docs as unknown as Doc[]
    if (!docs.length) return DEFAULT_EDUCATION
    return docs.map((doc, index) => ({
      id: str(doc.id, `edu-${index + 1}`),
      degree: str(doc.degree, ''),
      institution: str(doc.institution, ''),
      location: str(doc.location, ''),
      period: str(doc.period, ''),
      grade: str(doc.grade, ''),
      summary: str(doc.summary, ''),
      highlights: list<Doc>(doc.highlights)
        .map((h) => str(h.text, ''))
        .filter(Boolean),
      coursework: list<Doc>(doc.coursework)
        .map((c) => str(c.name, ''))
        .filter(Boolean),
    }))
  } catch {
    return DEFAULT_EDUCATION
  }
})

function mapProfile(doc: Doc): Profile {
  const d = DEFAULT_PROFILE
  const pillarRows = list<Doc>(doc.pillars)
  const pillars = pillarRows.length
    ? pillarRows.map((row, index) => ({
        code: str(row.code, d.pillars[index]?.code ?? String.fromCharCode(65 + index)),
        label: str(row.label, d.pillars[index]?.label ?? ''),
        bio: str(row.bio, d.pillars[index]?.bio ?? d.bio),
      }))
    : d.pillars
  const greetings = list<Doc>(doc.greetings)
    .map((row) => str(row.word, ''))
    .filter(Boolean)
  const services = list<Doc>(doc.services)
    .map((row) => str(row.label, ''))
    .filter(Boolean)

  return {
    name: str(doc.name, d.name),
    role: str(doc.role, d.role),
    headlineTop: str(doc.headlineTop, d.headlineTop),
    headlineBottom: str(doc.headlineBottom, d.headlineBottom),
    availabilityText: str(doc.availabilityText, d.availabilityText),
    availabilityActive: typeof doc.availabilityActive === 'boolean' ? doc.availabilityActive : d.availabilityActive,
    bio: str(doc.bio, d.bio),
    greetings: greetings.length ? greetings : d.greetings,
    pillars,
    backdrop: img(doc.backdropImage),
    heroVideo: img(doc.heroVideo)?.url ?? null,
    statement: str(doc.statement, d.statement),
    email: str(doc.email, d.email),
    phone: str(doc.phone, d.phone),
    githubUrl: str(doc.githubUrl, d.githubUrl),
    linkedinUrl: str(doc.linkedinUrl, d.linkedinUrl),
    services: services.length ? services : d.services,
  }
}

function mapProject(doc: Doc, index: number): Project {
  const d = DEFAULT_PROJECTS[index % DEFAULT_PROJECTS.length]
  const rows = <T>(key: string, map: (row: Doc) => T): T[] => list<Doc>(doc[key]).map(map)
  const pillar = doc.pillar === 'B' || doc.pillar === 'C' ? doc.pillar : 'A'
  const themes: ArtTheme[] = ['dashboard', 'editor', 'ledger', 'ai', 'terminal']
  const artTheme = themes.includes(doc.artTheme as ArtTheme) ? (doc.artTheme as ArtTheme) : d.artTheme

  return {
    id: String(doc.id),
    title: str(doc.title, 'Untitled'),
    slug: str(doc.slug, String(doc.id)),
    subtitle: str(doc.subtitle, ''),
    category: str(doc.category, 'PROJECT'),
    eyebrow: str(doc.eyebrow, ''),
    duration: str(doc.duration, ''),
    pillar,
    cover: img(doc.coverImage),
    artTheme,
    summary: str(doc.summary, ''),
    role: str(doc.role, ''),
    client: str(doc.client, ''),
    platform: str(doc.platform, ''),
    year: str(doc.year, ''),
    scope: str(doc.scope, ''),
    liveUrl: str(doc.liveUrl, ''),
    repoUrl: str(doc.repoUrl, ''),
    techStack: rows('techStack', (row) => str(row.name, '')).filter(Boolean),
    metrics: rows('keyMetrics', (row) => ({ value: str(row.value, ''), label: str(row.label, '') })),
    problemStatement: str(doc.problemStatement, ''),
    outcome: str(doc.outcome, ''),
    personas: rows('personas', (row) => ({
      role: str(row.role, ''),
      context: str(row.context, ''),
      need: str(row.need, ''),
      painPoint: str(row.painPoint, ''),
    })),
    insights: rows('insights', (row) => ({ finding: str(row.finding, ''), implication: str(row.implication, '') })),
    flow: rows('flow', (row) => ({ title: str(row.title, ''), detail: str(row.detail, '') })),
    decisions: rows('decisions', (row) => ({
      label: str(row.label, ''),
      title: str(row.title, ''),
      rationale: str(row.rationale, ''),
      solution: str(row.solution, ''),
    })),
    palette: rows('palette', (row) => ({ name: str(row.name, ''), hex: str(row.hex, '#151515') })),
    reflection: str(doc.reflection, ''),
    deliverables: rows('deliverables', (row) => str(row.label, '')).filter(Boolean),
    screenshot: img(doc.screenshot),
  }
}

function mapAbout(doc: Doc): About {
  const d = DEFAULT_ABOUT
  const roleRows = list<Doc>(doc.roles)
  const statRows = list<Doc>(doc.stats)
  const rituals = list<Doc>(doc.rituals)
    .map((row) => str(row.label, ''))
    .filter(Boolean)
  const checklist = list<Doc>(doc.checklist).map((row) => ({ label: str(row.label, ''), done: Boolean(row.done) }))

  return {
    roles: roleRows.length
      ? roleRows.map((row, index) => {
          const fallback = d.roles[index % d.roles.length]
          return {
            title: str(row.title, fallback.title),
            caption: str(row.caption, ''),
            badge: str(row.badge, fallback.badge),
            photo: photoFrom(row, { ...fallback.photo, caption: str(row.title, fallback.title) }),
          }
        })
      : d.roles,
    story: str(doc.story, d.story),
    stats: statRows.length
      ? statRows.map((row) => ({ value: str(row.value, ''), label: str(row.label, '') }))
      : d.stats,
    counterValue: str(doc.counterValue, d.counterValue),
    counterLabel: str(doc.counterLabel, d.counterLabel),
    song: {
      title: str(doc.songTitle, d.song.title),
      artist: str(doc.songArtist, d.song.artist),
      cover: img(doc.songCover),
    },
    rituals: rituals.length ? rituals : d.rituals,
    checklist: checklist.length ? checklist : d.checklist,
    stack: photos(doc.stack, d.stack),
    snapshots: photos(doc.snapshots, d.snapshots),
    envelopeTitle: str(doc.envelopeTitle, d.envelopeTitle),
    envelopePhotos: photos(doc.envelopePhotos, d.envelopePhotos),
  }
}

function mapPlayground(doc: Doc): Playground {
  const d = DEFAULT_PLAYGROUND
  const frames = list<Doc>(doc.frames)
  const shapes = ['portrait', 'square', 'landscape'] as const
  return {
    titleLead: str(doc.titleLead, d.titleLead),
    titleScript: str(doc.titleScript, d.titleScript),
    intro: str(doc.intro, d.intro),
    frames: frames.length
      ? frames.map((row, index) => {
          const fallback = d.frames[index % d.frames.length]
          const shape = shapes.includes(row.shape as (typeof shapes)[number])
            ? (row.shape as (typeof shapes)[number])
            : fallback.shape
          return {
            title: str(row.title, fallback.title),
            caption: str(row.caption, ''),
            photo: photoFrom(row, { ...fallback.photo, caption: str(row.title, fallback.title) }),
            shape,
          }
        })
      : d.frames,
  }
}
