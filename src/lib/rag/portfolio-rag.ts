import config from '@payload-config'
import { getPayload } from 'payload'

import {
  getAboutContent,
  getBlogsContent,
  getEducationContent,
  getExperienceContent,
  getSiteContent,
} from '@/lib/content'

export interface RagChunk {
  id: string
  source: string
  category: string
  text: string
  embedding: number[]
}

export interface RetrievedChunk {
  id: string
  source: string
  category: string
  text: string
  score: number
}

const DIM = 256

const STOP_WORDS = new Set([
  'the',
  'is',
  'at',
  'which',
  'on',
  'a',
  'an',
  'and',
  'or',
  'of',
  'to',
  'in',
  'for',
  'with',
  'as',
  'by',
  'that',
  'this',
  'it',
  'from',
  'be',
  'are',
  'was',
  'were',
  'have',
  'has',
  'had',
  'do',
  'does',
  'did',
  'can',
  'could',
  'will',
  'would',
  'should',
  'what',
  'who',
  'where',
  'when',
  'why',
  'how',
  'me',
  'my',
  'your',
  'you',
  'about',
  'tell',
  'please',
])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
}

function hashToken(token: string): number {
  let h = 2166136261
  for (let i = 0; i < token.length; i++) {
    h ^= token.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/**
 * Deterministic 256-dim normalized dense vector embedding using word tokens + character trigrams.
 */
export function embedText(text: string): number[] {
  const vec = new Float64Array(DIM)
  const tokens = tokenize(text)

  for (const token of tokens) {
    const idx = hashToken(token) % DIM
    vec[idx] += 2.0
    // Character trigrams for fuzzy/stem matching
    if (token.length >= 4) {
      for (let i = 0; i <= token.length - 3; i++) {
        const tri = token.slice(i, i + 3)
        vec[hashToken(tri) % DIM] += 0.45
      }
    }
  }

  let norm = 0
  for (let i = 0; i < DIM; i++) norm += vec[i] * vec[i]
  norm = Math.sqrt(norm) || 1

  const out: number[] = new Array(DIM)
  for (let i = 0; i < DIM; i++) out[i] = Number((vec[i] / norm).toFixed(5))
  return out
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length)
  let dot = 0
  for (let i = 0; i < len; i++) dot += a[i] * b[i]
  return dot
}

async function buildPortfolioChunks(): Promise<RagChunk[]> {
  const [{ profile, projects }, about, blogs, experiences, education] = await Promise.all([
    getSiteContent(),
    getAboutContent(),
    getBlogsContent(),
    getExperienceContent(),
    getEducationContent(),
  ])

  const raw: { id: string; source: string; category: string; text: string }[] = []

  raw.push({
    id: 'profile-overview',
    source: 'Profile & Contact',
    category: 'profile',
    text: [
      `Name: ${profile.name}`,
      `Role: ${profile.role}`,
      `Availability: ${profile.availabilityText}`,
      `Bio: ${profile.bio}`,
      `Statement: ${profile.statement}`,
      `Pillars: ${profile.pillars.map((p) => `${p.label} — ${p.bio}`).join(' | ')}`,
      `Services offered: ${profile.services.join(', ')}`,
      `Email: ${profile.email}`,
      `Phone / Contact Number: ${profile.phone}`,
      `GitHub: ${profile.githubUrl}`,
      `LinkedIn: ${profile.linkedinUrl}`,
    ].join('\n'),
  })

  raw.push({
    id: 'about-story',
    source: 'About Page',
    category: 'about',
    text: [
      `About ${profile.name}: ${about.story}`,
      `Roles: ${about.roles.map((r) => `${r.title} (${r.caption})`).join(', ')}`,
      `Key Stats: ${about.stats.map((s) => `${s.value} ${s.label}`).join(', ')}`,
      `Daily Rituals: ${about.rituals.join(', ')}`,
    ].join('\n'),
  })

  for (const project of projects) {
    raw.push({
      id: `project-${project.slug}`,
      source: `Project: ${project.title}`,
      category: 'project',
      text: [
        `Project: ${project.title} (${project.category}, ${project.year})`,
        `Subtitle: ${project.subtitle}`,
        `Summary: ${project.summary}`,
        `Role: ${project.role} | Client: ${project.client} | Platform: ${project.platform} | Scope: ${project.scope}`,
        `Tech Stack: ${project.techStack.join(', ')}`,
        `Key Metrics: ${project.metrics.map((m) => `${m.value} ${m.label}`).join('; ')}`,
        `Problem: ${project.problemStatement}`,
        `Outcome: ${project.outcome}`,
        `Deliverables: ${project.deliverables.join(', ')}`,
        project.liveUrl ? `Live URL: ${project.liveUrl}` : '',
        project.repoUrl ? `Repo URL: ${project.repoUrl}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    })
  }

  for (const exp of experiences) {
    raw.push({
      id: `experience-${exp.id}`,
      source: `Experience: ${exp.company}`,
      category: 'experience',
      text: [
        `Work Experience: ${exp.role} at ${exp.company} (${exp.period}, ${exp.type}, ${exp.location})`,
        `Summary: ${exp.summary}`,
        `Highlights: ${exp.highlights.join(' | ')}`,
        `Tech Stack: ${exp.techStack.join(', ')}`,
      ].join('\n'),
    })
  }

  for (const edu of education) {
    raw.push({
      id: `education-${edu.id}`,
      source: `Education: ${edu.institution}`,
      category: 'education',
      text: [
        `Education: ${edu.degree} at ${edu.institution} (${edu.period}${edu.location ? `, ${edu.location}` : ''})`,
        edu.grade ? `Grade / Credential: ${edu.grade}` : '',
        edu.summary ? `Summary: ${edu.summary}` : '',
        edu.highlights.length ? `Highlights: ${edu.highlights.join(' | ')}` : '',
        edu.coursework.length ? `Coursework: ${edu.coursework.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    })
  }

  for (const post of blogs) {
    raw.push({
      id: `blog-${post.slug}`,
      source: `Blog: ${post.title}`,
      category: 'blog',
      text: [
        `Blog Post: ${post.title} (${post.category}, ${post.publishedAt}, ${post.readTime})`,
        `Excerpt: ${post.excerpt}`,
        `Tags: ${post.tags.join(', ')}`,
        `Content: ${post.content.slice(0, 1200)}`,
      ].join('\n'),
    })
  }

  return raw.map((item) => ({
    ...item,
    embedding: embedText(`${item.source} ${item.category} ${item.text}`),
  }))
}

// In-memory cache + Postgres vector table persistence
let cachedChunks: RagChunk[] | null = null
let lastSyncedAt = 0
const SYNC_TTL_MS = 5 * 60 * 1000

async function syncToPostgres(chunks: RagChunk[]): Promise<void> {
  try {
    const payload = await getPayload({ config })
    const pool = (payload.db as unknown as { pool?: { query: (sql: string, params?: unknown[]) => Promise<unknown> } }).pool
    if (!pool) return

    await pool.query(`
      CREATE TABLE IF NOT EXISTS portfolio_rag_chunks (
        id TEXT PRIMARY KEY,
        source TEXT NOT NULL,
        category TEXT NOT NULL,
        content TEXT NOT NULL,
        embedding JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    for (const chunk of chunks) {
      await pool.query(
        `INSERT INTO portfolio_rag_chunks (id, source, category, content, embedding, updated_at)
         VALUES ($1, $2, $3, $4, $5::jsonb, NOW())
         ON CONFLICT (id) DO UPDATE SET
           source = EXCLUDED.source,
           category = EXCLUDED.category,
           content = EXCLUDED.content,
           embedding = EXCLUDED.embedding,
           updated_at = NOW()`,
        [chunk.id, chunk.source, chunk.category, chunk.text, JSON.stringify(chunk.embedding)],
      )
    }
  } catch (err) {
    console.warn('[rag] Postgres vector sync skipped:', (err as Error).message)
  }
}

export async function getVectorChunks(): Promise<RagChunk[]> {
  const now = Date.now()
  if (cachedChunks && now - lastSyncedAt < SYNC_TTL_MS) {
    return cachedChunks
  }
  const chunks = await buildPortfolioChunks()
  cachedChunks = chunks
  lastSyncedAt = now
  // Persist vectors in Postgres in the background
  void syncToPostgres(chunks)
  return chunks
}

const PORTFOLIO_INTENT_RE =
  /\b(rakesh|swain|portfolio|project|projects|work|experience|job|company|career|education|degree|college|university|certif|blog|blogs|article|skill|skills|stack|tech|contact|email|phone|number|github|linkedin|hire|freelance|available|availability|about|bio|resume|cv|cloudpulse|aether|nexus|synthflow|kubedeploy|service|services|who are you|what do you do|hi|hello|hey|namaste)\b/i

export function isLikelyPortfolioQuery(query: string, topScore: number): boolean {
  if (PORTFOLIO_INTENT_RE.test(query)) return true
  return topScore >= 0.22
}

export async function retrievePortfolioContext(query: string, topK = 5): Promise<RetrievedChunk[]> {
  const chunks = await getVectorChunks()
  const qVec = embedText(query)
  const qTokens = new Set(tokenize(query))

  const scored = chunks.map((chunk) => {
    let score = cosineSimilarity(qVec, chunk.embedding)
    // Keyword boost for exact entity matches
    const lower = `${chunk.source} ${chunk.text}`.toLowerCase()
    let hits = 0
    for (const token of qTokens) {
      if (lower.includes(token)) hits += 1
    }
    if (qTokens.size > 0) {
      score += (hits / qTokens.size) * 0.2
    }
    return {
      id: chunk.id,
      source: chunk.source,
      category: chunk.category,
      text: chunk.text,
      score,
    }
  })

  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, topK)
}
