'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

interface Song {
  id: number
  title: string
  artist: string
  movie: string
  year: string
}

const BOLLYWOOD_90S_PLAYLIST: Song[] = [
  { id: 1, title: 'Pehla Nasha', artist: 'Udit Narayan, Sadhana Sargam', movie: 'Jo Jeeta Wohi Sikandar', year: '1992' },
  { id: 2, title: 'Tujhe Dekha To', artist: 'Kumar Sanu, Lata Mangeshkar', movie: 'Dilwale Dulhania Le Jayenge', year: '1995' },
  { id: 3, title: 'Chura Ke Dil Mera', artist: 'Kumar Sanu, Alka Yagnik', movie: 'Main Khiladi Tu Anari', year: '1994' },
  { id: 4, title: 'Ek Ladki Ko Dekha', artist: 'Kumar Sanu', movie: '1942: A Love Story', year: '1994' },
  { id: 5, title: 'Chaiyya Chaiyya', artist: 'Sukhwinder Singh, Sapna Awasthi', movie: 'Dil Se', year: '1998' },
  { id: 6, title: 'Kuch Kuch Hota Hai', artist: 'Udit Narayan, Alka Yagnik', movie: 'Kuch Kuch Hota Hai', year: '1998' },
  { id: 7, title: 'Dil To Pagal Hai', artist: 'Lata Mangeshkar, Udit Narayan', movie: 'Dil To Pagal Hai', year: '1997' },
  { id: 8, title: 'Tip Tip Barsa Paani', artist: 'Alka Yagnik, Udit Narayan', movie: 'Mohra', year: '1994' },
  { id: 9, title: 'Tu Cheez Badi Hai Mast', artist: 'Udit Narayan, Kavita Krishnamurthy', movie: 'Mohra', year: '1994' },
  { id: 10, title: 'Ae Mere Humsafar', artist: 'Udit Narayan, Alka Yagnik', movie: 'Qayamat Se Qayamat Tak', year: '1990' },
  { id: 11, title: 'Dheere Dheere Se Meri Zindagi', artist: 'Kumar Sanu, Anuradha Paudwal', movie: 'Aashiqui', year: '1990' },
  { id: 12, title: 'Nazar Ke Samne', artist: 'Kumar Sanu, Anuradha Paudwal', movie: 'Aashiqui', year: '1990' },
  { id: 13, title: 'Mera Dil Bhi Kitna Pagal Hai', artist: 'Kumar Sanu, Alka Yagnik', movie: 'Saajan', year: '1991' },
  { id: 14, title: 'Dekha Hai Pehli Baar', artist: 'S. P. Balasubrahmanyam, Alka Yagnik', movie: 'Saajan', year: '1991' },
  { id: 15, title: 'Bahut Pyar Karte Hain', artist: 'Anuradha Paudwal', movie: 'Saajan', year: '1991' },
  { id: 16, title: 'Pardesi Pardesi', artist: 'Udit Narayan, Alka Yagnik', movie: 'Raja Hindustani', year: '1996' },
  { id: 17, title: 'Aaye Ho Meri Zindagi Mein', artist: 'Udit Narayan', movie: 'Raja Hindustani', year: '1996' },
  { id: 18, title: 'O O Jaane Jaana', artist: 'Kamaal Khan', movie: 'Pyaar Kiya To Darna Kya', year: '1998' },
  { id: 19, title: 'Bahon Ke Darmiyan', artist: 'Alka Yagnik, Hariharan', movie: 'Khamoshi', year: '1996' },
  { id: 20, title: 'Aankhon Ki Gustakhiyan', artist: 'Kumar Sanu, Kavita Krishnamurthy', movie: 'Hum Dil De Chuke Sanam', year: '1999' },
  { id: 21, title: 'Tadap Tadap Ke', artist: 'KK, Dominique Cerejo', movie: 'Hum Dil De Chuke Sanam', year: '1999' },
  { id: 22, title: 'Chand Chhupa Badal Mein', artist: 'Udit Narayan, Alka Yagnik', movie: 'Hum Dil De Chuke Sanam', year: '1999' },
  { id: 23, title: 'Taal Se Taal Mila', artist: 'Alka Yagnik, Udit Narayan', movie: 'Taal', year: '1999' },
  { id: 24, title: 'Ishq Bina', artist: 'Anuradha Sriram, Sonu Nigam', movie: 'Taal', year: '1999' },
  { id: 25, title: 'Sandese Aate Hain', artist: 'Sonu Nigam, Roop Kumar Rathod', movie: 'Border', year: '1997' },
  { id: 26, title: 'Mehndi Laga Ke Rakhna', artist: 'Lata Mangeshkar, Udit Narayan', movie: 'Dilwale Dulhania Le Jayenge', year: '1995' },
  { id: 27, title: 'Ho Gaya Hai Tujhko To Pyar Sajna', artist: 'Lata Mangeshkar, Udit Narayan', movie: 'Dilwale Dulhania Le Jayenge', year: '1995' },
  { id: 28, title: 'Ruk Ja O Dil Deewane', artist: 'Udit Narayan', movie: 'Dilwale Dulhania Le Jayenge', year: '1995' },
  { id: 29, title: 'Baazigar O Baazigar', artist: 'Kumar Sanu, Alka Yagnik', movie: 'Baazigar', year: '1993' },
  { id: 30, title: 'Ye Kaali Kaali Aankhen', artist: 'Kumar Sanu, Anu Malik', movie: 'Baazigar', year: '1993' },
  { id: 31, title: 'Jaadu Teri Nazar', artist: 'Udit Narayan', movie: 'Darr', year: '1993' },
  { id: 32, title: 'Tu Mere Samne', artist: 'Lata Mangeshkar, Udit Narayan', movie: 'Darr', year: '1993' },
  { id: 33, title: 'Saathiya Tune Kya Kiya', artist: 'S. P. Balasubrahmanyam, K. S. Chithra', movie: 'Love', year: '1991' },
  { id: 34, title: 'Pehla Pehla Pyar', artist: 'S. P. Balasubrahmanyam', movie: 'Hum Aapke Hain Koun', year: '1994' },
  { id: 35, title: 'Didi Tera Devar Deewana', artist: 'Lata Mangeshkar, S. P. Balasubrahmanyam', movie: 'Hum Aapke Hain Koun', year: '1994' },
  { id: 36, title: 'Dil Hai Ki Manta Nahin', artist: 'Kumar Sanu, Anuradha Paudwal', movie: 'Dil Hai Ki Manta Nahin', year: '1991' },
  { id: 37, title: 'Ghoonghat Ki Aad Se', artist: 'Kumar Sanu, Alka Yagnik', movie: 'Hum Hain Rahi Pyar Ke', year: '1993' },
  { id: 38, title: 'Do Dil Mil Rahe Hain', artist: 'Kumar Sanu', movie: 'Pardes', year: '1997' },
  { id: 39, title: 'Meri Mehbooba', artist: 'Kumar Sanu, Alka Yagnik', movie: 'Pardes', year: '1997' },
  { id: 40, title: 'Yeh Dil Deewana', artist: 'Sonu Nigam', movie: 'Pardes', year: '1997' },
  { id: 41, title: 'Hoshwalon Ko Khabar Kya', artist: 'Jagjit Singh', movie: 'Sarfarosh', year: '1999' },
  { id: 42, title: 'Jo Haal Dil Ka', artist: 'Kumar Sanu, Alka Yagnik', movie: 'Sarfarosh', year: '1999' },
  { id: 43, title: 'Bholi Si Surat', artist: 'Lata Mangeshkar, Udit Narayan', movie: 'Dil To Pagal Hai', year: '1997' },
  { id: 44, title: 'Are Re Are', artist: 'Lata Mangeshkar, Udit Narayan', movie: 'Dil To Pagal Hai', year: '1997' },
  { id: 45, title: 'Ladki Badi Anjani Hai', artist: 'Kumar Sanu, Alka Yagnik', movie: 'Kuch Kuch Hota Hai', year: '1998' },
  { id: 46, title: 'Saajanji Ghar Aaye', artist: 'Kumar Sanu, Alka Yagnik, Kavita', movie: 'Kuch Kuch Hota Hai', year: '1998' },
  { id: 47, title: 'Tujhe Yaad Na Meri Aayee', artist: 'Alka Yagnik, Udit Narayan', movie: 'Kuch Kuch Hota Hai', year: '1998' },
  { id: 48, title: 'Tu Hi Re', artist: 'Hariharan, Kavita Krishnamurthy', movie: 'Bombay', year: '1995' },
  { id: 49, title: 'Kehna Hi Kya', artist: 'K. S. Chithra', movie: 'Bombay', year: '1995' },
  { id: 50, title: 'Roja Jaaneman', artist: 'S. P. Balasubrahmanyam', movie: 'Roja', year: '1992' },
  { id: 51, title: 'Dil Hai Chhota Sa', artist: 'Minmini', movie: 'Roja', year: '1992' },
  { id: 52, title: 'Urvasi Urvasi', artist: 'A. R. Rahman, Shankar Mahadevan', movie: 'Humse Hai Muqabala', year: '1994' },
  { id: 53, title: 'Muqabala Muqabala', artist: 'Mano, Swarnalatha', movie: 'Humse Hai Muqabala', year: '1994' },
  { id: 54, title: 'Tanha Tanha Yahan Pe Jeena', artist: 'Asha Bhosle', movie: 'Rangeela', year: '1995' },
  { id: 55, title: 'Hai Rama', artist: 'Hariharan, Swarnalatha', movie: 'Rangeela', year: '1995' },
]

const TOTAL = BOLLYWOOD_90S_PLAYLIST.length
const MAX_CONSECUTIVE_FAILURES = 3

interface YTPlayer {
  loadVideoById(videoId: string): void
  playVideo(): void
  pauseVideo(): void
  seekTo(seconds: number, allowSeekAhead: boolean): void
  getCurrentTime(): number
  getDuration(): number
  destroy(): void
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      width: string
      height: string
      playerVars: Record<string, number>
      events: {
        onReady: () => void
        onStateChange: (event: { data: number }) => void
        onError: (event: { data: number }) => void
      }
    },
  ) => YTPlayer
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

const YT_ENDED = 0
const YT_PLAYING = 1
const YT_PAUSED = 2

let apiPromise: Promise<YTNamespace> | null = null

function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  apiPromise ??= new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      if (window.YT) resolve(window.YT)
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    document.head.appendChild(script)
  })
  return apiPromise
}

function announce(playing: boolean) {
  window.dispatchEvent(new CustomEvent('rs:music', { detail: { playing } }))
}

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export function BollywoodPlayer() {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const [showList, setShowList] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [statusNote, setStatusNote] = useState('')

  const wrapperRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<Promise<YTPlayer> | null>(null)
  const indexRef = useRef(0)
  const shuffleRef = useRef(false)
  const requestRef = useRef(0)
  const failuresRef = useRef(0)
  const skipTimerRef = useRef<number | null>(null)
  const nextRef = useRef<() => void>(() => {})

  const current = BOLLYWOOD_90S_PLAYLIST[index]

  useEffect(() => {
    shuffleRef.current = shuffle
  }, [shuffle])

  const skipAfterFailure = useCallback((note: string) => {
    failuresRef.current += 1
    setPlaying(false)
    if (failuresRef.current >= MAX_CONSECUTIVE_FAILURES) {
      setStatusNote('Several songs failed in a row. Try another song.')
      return
    }
    setStatusNote(note)
    skipTimerRef.current = window.setTimeout(() => nextRef.current(), 900)
  }, [])

  const ensurePlayer = useCallback((): Promise<YTPlayer> => {
    playerRef.current ??= loadYouTubeApi().then(
      (YT) =>
        new Promise<YTPlayer>((resolve) => {
          const host = document.createElement('div')
          wrapperRef.current?.appendChild(host)
          const player: YTPlayer = new YT.Player(host, {
            width: '100%',
            height: '100%',
            playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
            events: {
              onReady: () => resolve(player),
              onStateChange: ({ data }) => {
                if (data === YT_PLAYING) {
                  failuresRef.current = 0
                  setStatusNote('')
                  setPlaying(true)
                  announce(true)
                } else if (data === YT_PAUSED) {
                  setPlaying(false)
                  announce(false)
                } else if (data === YT_ENDED) {
                  nextRef.current()
                }
              },
              onError: () => skipAfterFailure("This video can't be played here, skipping…"),
            },
          })
        }),
    )
    return playerRef.current
  }, [skipAfterFailure])

  const playSong = useCallback(
    async (songIdx: number) => {
      if (skipTimerRef.current !== null) window.clearTimeout(skipTimerRef.current)
      const song = BOLLYWOOD_90S_PLAYLIST[songIdx]
      indexRef.current = songIdx
      setIndex(songIdx)
      setLoading(true)
      setStatusNote('')
      setCurrentTime(0)
      setDuration(0)
      const requestId = ++requestRef.current

      try {
        const [player, res] = await Promise.all([
          ensurePlayer(),
          fetch(`/api/music/youtube?q=${encodeURIComponent(`${song.title} ${song.movie}`)}`),
        ])
        const data = (await res.json()) as { videoId?: string; error?: string }
        if (requestId !== requestRef.current) return

        if (res.status === 503) {
          setStatusNote('Add YOUTUBE_API_KEY to .env to play songs')
          setPlaying(false)
          return
        }
        if (!res.ok || !data.videoId) {
          skipAfterFailure('Song not found on YouTube, skipping…')
          return
        }
        setStarted(true)
        player.loadVideoById(data.videoId)
      } catch {
        if (requestId === requestRef.current) skipAfterFailure('Could not reach YouTube, skipping…')
      } finally {
        if (requestId === requestRef.current) setLoading(false)
      }
    },
    [ensurePlayer, skipAfterFailure],
  )

  const nextIndex = (from: number) => {
    if (!shuffleRef.current) return (from + 1) % TOTAL
    const pick = Math.floor(Math.random() * (TOTAL - 1))
    return pick >= from ? pick + 1 : pick
  }

  nextRef.current = () => void playSong(nextIndex(indexRef.current))

  const handlePrev = () => void playSong((indexRef.current - 1 + TOTAL) % TOTAL)

  const selectSong = (songIdx: number) => {
    failuresRef.current = 0
    void playSong(songIdx)
  }

  const togglePlay = async () => {
    if (!started) {
      failuresRef.current = 0
      await playSong(index)
      return
    }
    const player = await ensurePlayer()
    if (playing) player.pauseVideo()
    else player.playVideo()
  }

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      void playerRef.current?.then((player) => {
        setCurrentTime(player.getCurrentTime())
        setDuration(player.getDuration())
      })
    }, 500)
    return () => window.clearInterval(timer)
  }, [playing])

  useEffect(() => {
    return () => {
      if (skipTimerRef.current !== null) window.clearTimeout(skipTimerRef.current)
      void playerRef.current?.then((player) => player.destroy())
      announce(false)
    }
  }, [])

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#9BA1A5]/25 bg-[#151515] p-6 text-[#FEFCF4] md:col-span-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mori text-[10px] uppercase tracking-[0.08em] text-[#FAD13B]">
            90s Bollywood · {index + 1} / {TOTAL}
          </p>
          <h3 className="font-writer mt-1 truncate text-xl text-[#FEFCF4]" title={current.title}>
            {current.title}
          </h3>
          <p className="font-mori truncate text-xs text-[#9BA1A5]" title={`${current.artist} · ${current.movie}`}>
            {current.artist} · {current.movie} ({current.year})
          </p>
        </div>
        <button
          type="button"
          onClick={() => void togglePlay()}
          aria-label={playing ? `Pause ${current.title}` : `Play ${current.title}`}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FAD13B] text-[#151515] transition-transform hover:scale-105"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#151515] border-t-transparent" />
          ) : playing ? (
            <span className="text-xs font-bold tracking-widest">❚❚</span>
          ) : (
            <span className="ml-0.5 text-sm">▶</span>
          )}
        </button>
      </div>

      <div className={cn('my-5', !started && 'hidden')}>
        <div
          ref={wrapperRef}
          className="aspect-[16/10] min-h-[200px] w-full overflow-hidden rounded-lg bg-black [&>iframe]:h-full [&>iframe]:w-full"
        />
      </div>

      {!started && (
        <div className="my-5 flex items-center justify-center gap-4">
          <div className="font-mono-code flex h-24 w-24 flex-col justify-between rounded-lg bg-gradient-to-br from-[#2D6DC4] via-[#6D5BD0] to-[#FF8FB1] p-2 text-[10px] text-[#FEFCF4] shadow-md">
            <span>90s hits</span>
            <span className="text-lg leading-none">♫</span>
          </div>
          <div
            aria-hidden="true"
            className={cn('h-24 w-24 rounded-full shadow-md', loading && 'animate-spin-cd')}
            style={{
              background:
                'radial-gradient(circle, #151515 0 9%, #FEFCF4 9% 12%, transparent 12%), conic-gradient(from 0deg, #C9D6E8, #F3E7FA, #FDF3C4, #C8F0E0, #C9D6E8)',
            }}
          />
        </div>
      )}

      {showList && (
        <div className="mb-4 max-h-[176px] space-y-1 overflow-y-auto pr-1">
          {BOLLYWOOD_90S_PLAYLIST.map((song, i) => {
            const active = i === index
            return (
              <button
                key={song.id}
                type="button"
                onClick={() => selectSong(i)}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors',
                  active ? 'bg-[#FAD13B] text-[#151515]' : 'bg-white/5 text-[#FEFCF4]/85 hover:bg-white/10',
                )}
              >
                <div className="min-w-0">
                  <p className="font-mori truncate text-xs font-medium">
                    {String(i + 1).padStart(2, '0')}. {song.title}
                  </p>
                  <p className={cn('font-mori truncate text-[10px]', active ? 'text-[#151515]/75' : 'text-[#9BA1A5]')}>
                    {song.movie} · {song.year}
                  </p>
                </div>
                <span className="font-mono-code shrink-0 text-[10px]">{active && playing ? '▶' : song.year}</span>
              </button>
            )
          })}
        </div>
      )}

      <div>
        {statusNote && <p className="font-mono-code mb-1.5 text-[10px] text-[#FAD13B]">{statusNote}</p>}
        <div
          role="slider"
          aria-label="Seek track"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          onClick={(e) => {
            if (!duration) return
            const rect = e.currentTarget.getBoundingClientRect()
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
            void playerRef.current?.then((player) => player.seekTo(ratio * duration, true))
            setCurrentTime(ratio * duration)
          }}
          className="h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-[#FEFCF4]/15"
        >
          <div className="h-full bg-[#FAD13B] transition-all duration-200" style={{ width: `${pct}%` }} />
        </div>
        <div className="font-mono-code mt-2 flex items-center justify-between text-[11px] tabular-nums text-[#9BA1A5]">
          <span>
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous song"
              className="cursor-pointer rounded px-1.5 py-0.5 text-[#FEFCF4]/80 hover:bg-white/10 hover:text-[#FAD13B]"
            >
              ⏮
            </button>
            <button
              type="button"
              onClick={() => nextRef.current()}
              aria-label="Next song"
              className="cursor-pointer rounded px-1.5 py-0.5 text-[#FEFCF4]/80 hover:bg-white/10 hover:text-[#FAD13B]"
            >
              ⏭
            </button>
            <button
              type="button"
              onClick={() => setShuffle((s) => !s)}
              aria-label="Toggle shuffle"
              aria-pressed={shuffle}
              className={cn(
                'cursor-pointer rounded px-1.5 py-0.5 transition-colors',
                shuffle ? 'bg-[#FAD13B]/20 text-[#FAD13B]' : 'text-[#9BA1A5] hover:text-[#FEFCF4]',
              )}
            >
              ⇄
            </button>
            <button
              type="button"
              onClick={() => setShowList((v) => !v)}
              className={cn(
                'cursor-pointer rounded border px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] transition-colors',
                showList
                  ? 'border-[#FAD13B] bg-[#FAD13B] text-[#151515]'
                  : 'border-[#FEFCF4]/25 text-[#FEFCF4]/85 hover:border-[#FAD13B] hover:text-[#FAD13B]',
              )}
            >
              {showList ? 'Hide List' : `${TOTAL} Songs`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
