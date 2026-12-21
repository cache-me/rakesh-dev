'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { cn } from '@/lib/utils'

interface Message {
  role: 'user' | 'assistant'
  content: string
  sources?: string[]
}

interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`_>]/g, '').slice(0, 1200))
  utterance.lang = 'en-IN'
  utterance.rate = 1.02
  window.speechSynthesis.speak(utterance)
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

  const [voiceOn, setVoiceOn] = useState(false)
  const [listening, setListening] = useState(false)
  const [micSupported, setMicSupported] = useState(false)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, open])

  useEffect(() => {
    setMicSupported(getSpeechRecognition() !== null)
  }, [])

  useEffect(() => {
    if (!open) {
      recognitionRef.current?.stop()
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [open])

  const toggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop()
      return
    }
    const Ctor = getSpeechRecognition()
    if (!Ctor) return
    const recognition = new Ctor()
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false
    let finalText = ''
    recognition.onresult = (event) => {
      let interim = ''
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) finalText += result[0].transcript
        else interim += result[0].transcript
      }
      setInput(finalText || interim)
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => {
      setListening(false)
      recognitionRef.current = null
      if (finalText.trim()) void send(finalText)
    }
    recognitionRef.current = recognition
    setListening(true)
    recognition.start()
  }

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
        if (voiceOn && data.reply) speak(data.reply)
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
              <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (voiceOn && typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
                  setVoiceOn((v) => !v)
                }}
                aria-pressed={voiceOn}
                aria-label={voiceOn ? 'Turn off spoken replies' : 'Read replies aloud'}
                title={voiceOn ? 'Voice replies on' : 'Voice replies off'}
                className={cn(
                  'flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border text-xs transition-colors',
                  voiceOn
                    ? 'border-[#FAD13B] bg-[#FAD13B] text-[#151515]'
                    : 'border-[#FEFCF4]/30 text-[#FEFCF4] hover:bg-[#FEFCF4] hover:text-[#2D6DC4]',
                )}
              >
                {voiceOn ? '🔊' : '🔈'}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#FEFCF4]/30 text-xs text-[#FEFCF4] transition-colors hover:bg-[#FEFCF4] hover:text-[#2D6DC4]"
              >
                ✕
              </button>
              </div>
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
                placeholder={listening ? 'Listening… speak now' : "Ask about Rakesh's projects, skills..."}
                className="font-mori flex-1 rounded-lg border border-[#9BA1A5]/35 bg-[#FEFCF4] px-3 py-2 text-xs text-[#151515] placeholder:text-[#9BA1A5] focus:border-[#2D6DC4] focus:outline-none"
              />
              {micSupported && (
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={loading}
                  aria-pressed={listening}
                  aria-label={listening ? 'Stop voice input' : 'Ask with your voice'}
                  className={cn(
                    'flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border text-sm transition-colors disabled:opacity-50',
                    listening
                      ? 'animate-pulse border-rose-500 bg-rose-500 text-white'
                      : 'border-[#2D6DC4]/30 bg-[#FEFCF4] text-[#2D6DC4] hover:bg-[#2D6DC4]/10',
                  )}
                >
                  🎙
                </button>
              )}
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
