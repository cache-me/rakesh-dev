export const FALLBACK_MODEL = 'claude-sonnet-5-5'

export interface ClaudeMessage {
  role: 'user' | 'assistant'
  content: string
}

/**
 * Returns Claude's text reply, or null when no API key is set or the request fails,
 * so callers can fall back to a non-AI answer. Retries once with FALLBACK_MODEL
 * when the configured model has been retired (404).
 */
export async function askClaude({
  system,
  messages,
  maxTokens = 800,
}: {
  system: string
  messages: ClaudeMessage[]
  maxTokens?: number
}): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null

  const configured = process.env.ANTHROPIC_MODEL || FALLBACK_MODEL
  // `temperature` is rejected (400) by current Claude models, so it is intentionally not sent.
  const call = (model: string) =>
    fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }),
    })

  try {
    let res = await call(configured)
    if (res.status === 404 && configured !== FALLBACK_MODEL) {
      await res.text().catch(() => '')
      console.error('[claude] model not found, retrying with fallback:', configured, '->', FALLBACK_MODEL)
      res = await call(FALLBACK_MODEL)
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      console.error('[claude] API error:', res.status, errText.slice(0, 300))
      return null
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] }
    const text = (data.content ?? [])
      .filter((c) => c.type === 'text' && c.text)
      .map((c) => c.text)
      .join('\n')
      .trim()
    return text || null
  } catch (error) {
    console.error('[claude] request failed:', error)
    return null
  }
}
