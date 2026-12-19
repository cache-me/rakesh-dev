import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { board?: string; legalMoves?: string[] }
    const legalMoves = Array.isArray(body.legalMoves) ? body.legalMoves : []
    if (legalMoves.length === 0) {
      return NextResponse.json({ error: 'No legal moves' }, { status: 400 })
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json({ move: legalMoves[0], source: 'engine' })
    }

    const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5'
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 64,
        system:
          'You are playing Black in a chess game. Pick the single strongest move from the provided legalMoves list. Reply with ONLY the exact move string from legalMoves (e.g. e7e5) and nothing else.',
        messages: [
          {
            role: 'user',
            content: `Board (8 rows, uppercase=White, lowercase=Black, .=empty):\n${body.board ?? ''}\n\nLegal moves for Black:\n${legalMoves.join(', ')}`,
          },
        ],
      }),
    })

    if (res.ok) {
      const data = (await res.json()) as { content?: { type: string; text?: string }[] }
      const text = (data.content ?? [])
        .filter((c) => c.type === 'text' && c.text)
        .map((c) => c.text)
        .join(' ')
        .trim()
      const picked = legalMoves.find((m) => text.includes(m))
      if (picked) {
        return NextResponse.json({ move: picked, source: 'claude' })
      }
    }

    return NextResponse.json({ move: legalMoves[0], source: 'engine' })
  } catch {
    return NextResponse.json({ error: 'AI move failed' }, { status: 500 })
  }
}
