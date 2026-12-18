import { NextResponse } from 'next/server'

import { isLikelyPortfolioQuery, retrievePortfolioContext } from '@/lib/rag/portfolio-rag'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

const REFUSAL_MESSAGE =
  "I'm Rakesh Swain's portfolio assistant, so I can only answer questions related to Rakesh's portfolio — his projects, work experience, education, tech stack, blogs, or contact details. Feel free to ask anything about his work!"

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] }
    const messages = Array.isArray(body.messages) ? body.messages : []
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')
    const query = lastUser?.content?.trim() ?? ''

    if (!query) {
      return NextResponse.json({ error: 'Please enter a message.' }, { status: 400 })
    }

    const retrieved = await retrievePortfolioContext(query, 5)
    const topScore = retrieved[0]?.score ?? 0

    // Fast guardrail for clearly off-topic queries
    if (!isLikelyPortfolioQuery(query, topScore)) {
      return NextResponse.json({
        reply: REFUSAL_MESSAGE,
        sources: [],
        restricted: true,
      })
    }

    const contextBlock = retrieved
      .map((chunk, i) => `[${i + 1}] (${chunk.source})\n${chunk.text}`)
      .join('\n\n---\n\n')

    const sources = retrieved.slice(0, 3).map((c) => c.source)
    const apiKey = process.env.ANTHROPIC_API_KEY

    if (!apiKey) {
      // Graceful RAG fallback when ANTHROPIC_API_KEY is not yet set
      const summary = retrieved
        .slice(0, 2)
        .map((c) => `**${c.source}**\n${c.text.split('\n').slice(0, 4).join('\n')}`)
        .join('\n\n')
      return NextResponse.json({
        reply: `${summary}\n\n*(Note: Add \`ANTHROPIC_API_KEY\` to \`.env\` to enable full Claude conversational answers.)*`,
        sources,
        model: 'rag-fallback',
      })
    }

    const model = process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-latest'
    const systemPrompt = `You are the official AI portfolio assistant for Rakesh Swain (Full-Stack Developer).

STRICT RULES:
1. You MUST ONLY answer questions about Rakesh Swain's portfolio: his bio, skills, services, projects, case studies, work experience, education, blogs, and contact information.
2. Base your answers strictly on the RETRIEVED PORTFOLIO CONTEXT below. Do not invent facts, employers, dates, or links that are not in the context.
3. If the user asks ANYTHING unrelated to Rakesh Swain's portfolio (e.g., general coding help, math, weather, news, politics, movies, jokes, other people, writing essays), you MUST politely refuse using this exact intent: "${REFUSAL_MESSAGE}"
4. Keep answers concise, friendly, and helpful. Use plain text or short bullet points.

RETRIEVED PORTFOLIO CONTEXT:
${contextBlock}`

    const trimmedHistory = messages
      .slice(-6)
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({ role: m.role, content: String(m.content).slice(0, 2000) }))

    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 450,
        temperature: 0.2,
        system: systemPrompt,
        messages: trimmedHistory,
      }),
    })

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text().catch(() => '')
      console.error('[chat] Anthropic API error:', anthropicRes.status, errText.slice(0, 300))
      return NextResponse.json(
        { error: 'Claude API request failed. Please check ANTHROPIC_API_KEY and try again.' },
        { status: 502 },
      )
    }

    const data = (await anthropicRes.json()) as {
      content?: Array<{ type: string; text?: string }>
    }
    const reply =
      data.content
        ?.filter((block) => block.type === 'text' && block.text)
        .map((block) => block.text)
        .join('\n')
        .trim() || REFUSAL_MESSAGE

    return NextResponse.json({
      reply,
      sources,
      model,
    })
  } catch (error) {
    console.error('[chat] Unexpected error:', error)
    return NextResponse.json({ error: 'Something went wrong while answering your question.' }, { status: 500 })
  }
}
