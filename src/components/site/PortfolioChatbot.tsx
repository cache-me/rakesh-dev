'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { cn } from '@/lib/utils'

interface Message {
  role: 'user' | 'assistant'
  content: string
  sources?: string[]
}

const STARTERS = [
  'Tell me about Rakesh',
  'What are his top projects?',
  'Work experience & tech stack',
  'How can I contact him?',
]

export function PortfolioChatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hi! I'm Rakesh Swain's AI assistant (powered by Claude + RAG). Ask me anything about Rakesh's projects, experience, education, blogs, or how to work with him.",
    },
  ])

  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, open])

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    const nextMessages: Message[] = [...messages, { role: 'user', content: trimmed }]
    setMessages(nextMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
        }),
      })
      const data = (await res.json()) as { reply?: string; sources?: string[]; error?: string }
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: data.error || 'Could not reach the assistant right now.' },
        ])
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.reply || 'No response received.',
            sources: data.sources,
          },
        ])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Network error. Please try again in a moment.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(input)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close portfolio AI chatbot' : 'Open portfolio AI chatbot'}
        className="font-mori-semibold fixed bottom-16 right-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#2D6DC4] bg-[#FAD13B] px-4 py-2.5 text-xs uppercase tracking-[0.08em] text-[#151515] shadow-[4px_4px_0px_#2D6DC4] transition-all duration-150 hover:translate-y-[-1px] hover:shadow-[2px_2px_0px_#2D6DC4]"
      >
        <span aria-hidden="true" className="text-sm">
          ✦
        </span>
        <span>{open ? 'Close AI' : 'Ask Rakesh AI'}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            aria-label="Rakesh Swain Portfolio AI Assistant"
            className="fixed bottom-28 right-5 z-50 flex h-[min(540px,72vh)] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border-2 border-[#2D6DC4] bg-[#FEFCF4] text-[#151515] shadow-[0_24px_70px_rgba(21,21,21,0.22)]"
          >
            <div className="flex items-center justify-between border-b border-[#2D6DC4]/15 bg-[#2D6DC4] px-4 py-3 text-[#FEFCF4]">
              <div>
                <p className="font-writer text-lg leading-tight">Rakesh&apos;s Portfolio AI</p>
                <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#FEFCF4]/75">
                  Claude · RAG Vector DB · Portfolio Only
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#FEFCF4]/30 text-xs text-[#FEFCF4] transition-colors hover:bg-[#FEFCF4] hover:text-[#2D6DC4]"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg, idx) => (
                <div key={idx} className={cn('flex flex-col', msg.role === 'user' ? 'items-end' : 'items-start')}>
                  <div
                    className={cn(
                      'max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                      msg.role === 'user'
                        ? 'font-mori rounded-br-sm bg-[#2D6DC4] text-[#FEFCF4]'
                        : 'font-writer-text rounded-bl-sm border border-[#2D6DC4]/15 bg-[#F1EFED] text-[#151515]',
                    )}
                  >
                    {msg.content}
                  </div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {msg.sources.map((src) => (
                        <span
                          key={src}
                          className="font-mono-code rounded border border-[#2D6DC4]/20 bg-[#FEFCF4] px-1.5 py-0.5 text-[9px] text-[#2D6DC4]"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="font-mono-code rounded-2xl rounded-bl-sm border border-[#2D6DC4]/15 bg-[#F1EFED] px-3.5 py-2 text-xs text-[#2D6DC4]">
                    Searching portfolio vectors...
                  </div>
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {STARTERS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void send(q)}
                      className="font-mori cursor-pointer rounded-full border border-[#2D6DC4]/30 bg-white px-3 py-1.5 text-[11px] text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-[#2D6DC4]/15 bg-white p-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Rakesh's projects, skills..."
                className="font-mori flex-1 rounded-lg border border-[#9BA1A5]/35 bg-[#FEFCF4] px-3 py-2 text-xs text-[#151515] placeholder:text-[#9BA1A5] focus:border-[#2D6DC4] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="font-mori-semibold cursor-pointer rounded-lg bg-[#2D6DC4] px-3.5 py-2 text-xs uppercase tracking-[0.06em] text-[#FEFCF4] transition-colors hover:bg-[#FAD13B] hover:text-[#151515] disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
