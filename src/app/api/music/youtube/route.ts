import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

interface SongVideo {
  videoId: string
  title: string
  thumbnail: string | null
}

type Pool = { query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> }

const memory = new Map<string, SongVideo>()
let tableReady: Promise<Pool | null> | null = null

function getPool(): Promise<Pool | null> {
  tableReady ??= (async () => {
    try {
      const payload = await getPayload({ config })
      const pool = (payload.db as unknown as { pool?: Pool }).pool
      if (!pool) return null
      await pool.query(`
        CREATE TABLE IF NOT EXISTS youtube_song_cache (
          query TEXT PRIMARY KEY,
          video_id TEXT NOT NULL,
          title TEXT NOT NULL,
          thumbnail TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `)
      return pool
    } catch (error) {
      console.warn('[music] YouTube cache table unavailable:', (error as Error).message)
      return null
    }
  })()
  return tableReady
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get('q')?.trim().slice(0, 200)
  if (!q) return NextResponse.json({ error: 'Missing query' }, { status: 400 })

  const key = q.toLowerCase()
  const hit = memory.get(key)
  if (hit) return NextResponse.json(hit)

  const pool = await getPool()
  if (pool) {
    const { rows } = await pool.query('SELECT video_id, title, thumbnail FROM youtube_song_cache WHERE query = $1', [key])
    if (rows[0]) {
      const cached: SongVideo = {
        videoId: String(rows[0].video_id),
        title: String(rows[0].title),
        thumbnail: rows[0].thumbnail ? String(rows[0].thumbnail) : null,
      }
      memory.set(key, cached)
      return NextResponse.json(cached)
    }
  }

  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'YOUTUBE_API_KEY is not set' }, { status: 503 })
  }

  const url = new URL('https://www.googleapis.com/youtube/v3/search')
  url.search = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoEmbeddable: 'true',
    maxResults: '1',
    regionCode: 'IN',
    q: `${q} song`,
    key: apiKey,
  }).toString()

  try {
    const res = await fetch(url)
    if (!res.ok) {
      console.error('[music] YouTube search failed:', res.status, (await res.text()).slice(0, 200))
      return NextResponse.json({ error: 'YouTube search failed' }, { status: 502 })
    }
    const data = (await res.json()) as {
      items?: Array<{
        id?: { videoId?: string }
        snippet?: { title?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } } }
      }>
    }
    const item = data.items?.find((i) => i.id?.videoId)
    if (!item?.id?.videoId) return NextResponse.json({ error: 'No video found' }, { status: 404 })

    const song: SongVideo = {
      videoId: item.id.videoId,
      title: item.snippet?.title ?? q,
      thumbnail: item.snippet?.thumbnails?.high?.url ?? item.snippet?.thumbnails?.medium?.url ?? null,
    }
    memory.set(key, song)
    if (pool) {
      await pool
        .query(
          `INSERT INTO youtube_song_cache (query, video_id, title, thumbnail) VALUES ($1, $2, $3, $4)
           ON CONFLICT (query) DO NOTHING`,
          [key, song.videoId, song.title, song.thumbnail],
        )
        .catch(() => {})
    }
    return NextResponse.json(song)
  } catch (error) {
    console.error('[music] YouTube search error:', error)
    return NextResponse.json({ error: 'YouTube search failed' }, { status: 502 })
  }
}
