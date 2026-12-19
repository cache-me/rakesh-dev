'use client'

import { useCallback, useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

type Piece = string // Uppercase = White (P,N,B,R,Q,K), Lowercase = Black (p,n,b,r,q,k), '' = empty
type Board = Piece[][]
type Move = { fr: number; fc: number; tr: number; tc: number; uci: string }

const GLYPHS: Record<string, string> = {
  K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
}

const PIECE_VAL: Record<string, number> = { p: 10, n: 30, b: 30, r: 50, q: 90, k: 900 }
const FILES = 'abcdefgh'

function initialBoard(): Board {
  return [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
  ]
}

const isWhite = (p: Piece) => p !== '' && p === p.toUpperCase()
const isBlack = (p: Piece) => p !== '' && p === p.toLowerCase()
const toUci = (fr: number, fc: number, tr: number, tc: number) => `${FILES[fc]}${8 - fr}${FILES[tc]}${8 - tr}`

function generateMoves(board: Board, whiteTurn: boolean): Move[] {
  const moves: Move[] = []
  const own = whiteTurn ? isWhite : isBlack
  const opp = whiteTurn ? isBlack : isWhite
  const inB = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c]
      if (!own(p)) continue
      const t = p.toLowerCase()

      if (t === 'p') {
        const dir = whiteTurn ? -1 : 1
        const startRow = whiteTurn ? 6 : 1
        if (inB(r + dir, c) && !board[r + dir][c]) {
          moves.push({ fr: r, fc: c, tr: r + dir, tc: c, uci: toUci(r, c, r + dir, c) })
          if (r === startRow && !board[r + 2 * dir][c]) {
            moves.push({ fr: r, fc: c, tr: r + 2 * dir, tc: c, uci: toUci(r, c, r + 2 * dir, c) })
          }
        }
        for (const dc of [-1, 1]) {
          if (inB(r + dir, c + dc) && opp(board[r + dir][c + dc])) {
            moves.push({ fr: r, fc: c, tr: r + dir, tc: c + dc, uci: toUci(r, c, r + dir, c + dc) })
          }
        }
      } else if (t === 'n') {
        for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
          const nr = r + dr
          const nc = c + dc
          if (inB(nr, nc) && !own(board[nr][nc])) {
            moves.push({ fr: r, fc: c, tr: nr, tc: nc, uci: toUci(r, c, nr, nc) })
          }
        }
      } else if (t === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue
            const nr = r + dr
            const nc = c + dc
            if (inB(nr, nc) && !own(board[nr][nc])) {
              moves.push({ fr: r, fc: c, tr: nr, tc: nc, uci: toUci(r, c, nr, nc) })
            }
          }
        }
      } else {
        const dirs =
          t === 'r'
            ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
            : t === 'b'
              ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
              : [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]]
        for (const [dr, dc] of dirs) {
          let nr = r + dr
          let nc = c + dc
          while (inB(nr, nc)) {
            if (own(board[nr][nc])) break
            moves.push({ fr: r, fc: c, tr: nr, tc: nc, uci: toUci(r, c, nr, nc) })
            if (opp(board[nr][nc])) break
            nr += dr
            nc += dc
          }
        }
      }
    }
  }
  return moves
}

function applyMove(board: Board, m: Move): Board {
  const next = board.map((row) => [...row])
  let piece = next[m.fr][m.fc]
  if (piece === 'P' && m.tr === 0) piece = 'Q'
  if (piece === 'p' && m.tr === 7) piece = 'q'
  next[m.tr][m.tc] = piece
  next[m.fr][m.fc] = ''
  return next
}

function scoreBoard(board: Board): number {
  let score = 0
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c]
      if (!p) continue
      const v = PIECE_VAL[p.toLowerCase()] ?? 0
      const centerBonus = r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 2 : 0
      score += isBlack(p) ? v + centerBonus : -(v + centerBonus)
    }
  }
  return score
}

function pickLocalAiMove(board: Board, moves: Move[]): Move {
  let best = moves[0]
  let bestVal = -Infinity
  for (const m of moves) {
    const after = applyMove(board, m)
    const val = scoreBoard(after) + Math.random() * 1.5
    if (val > bestVal) {
      bestVal = val
      best = m
    }
  }
  return best
}

export function ChessGame({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [board, setBoard] = useState<Board>(() => initialBoard())
  const [selected, setSelected] = useState<[number, number] | null>(null)
  const [thinking, setThinking] = useState(false)
  const [useClaude, setUseClaude] = useState(true)
  const [status, setStatus] = useState(`Your turn (Green) vs ${rival} AI (Yellow)`)
  const [history, setHistory] = useState<string[]>([])
  const [winner, setWinner] = useState<string | null>(null)

  const whiteMoves = generateMoves(board, true)
  const selectedTargets = selected
    ? whiteMoves.filter((m) => m.fr === selected[0] && m.fc === selected[1])
    : []

  const reset = () => {
    sfx.click(soundOn)
    setBoard(initialBoard())
    setSelected(null)
    setThinking(false)
    setWinner(null)
    setHistory([])
    setStatus(`Your turn (Green) vs ${rival} AI (Yellow)`)
  }

  const runAiTurn = useCallback(
    async (currentBoard: Board) => {
      const blackMoves = generateMoves(currentBoard, false)
      if (blackMoves.length === 0) {
        setWinner('You win!')
        setStatus('Checkmate / No moves for AI — You win!')
        return
      }

      setThinking(true)
      setStatus(useClaude ? 'Claude AI is thinking…' : `${rival} AI is thinking…`)

      let chosen = pickLocalAiMove(currentBoard, blackMoves)

      if (useClaude) {
        try {
          const boardStr = currentBoard.map((r) => r.map((c) => c || '.').join('')).join('\n')
          const res = await fetch('/api/games/chess', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ board: boardStr, legalMoves: blackMoves.map((m) => m.uci) }),
          })
          if (res.ok) {
            const data = (await res.json()) as { move?: string }
            const match = blackMoves.find((m) => m.uci === data.move)
            if (match) chosen = match
          }
        } catch {
          // fallback to local engine
        }
      }

      const nextBoard = applyMove(currentBoard, chosen)
      const whiteKingAlive = nextBoard.some((row) => row.includes('K'))
      sfx.click(soundOn)
      setBoard(nextBoard)
      setHistory((h) => [...h, `AI: ${chosen.uci}`])
      setThinking(false)

      if (!whiteKingAlive) {
        setWinner('AI wins!')
        setStatus(`${rival} AI captured your King!`)
      } else {
        setStatus(`AI played ${chosen.uci} · Your turn (Green)`)
      }
    },
    [rival, soundOn, useClaude],
  )

  const handleCellClick = (r: number, c: number) => {
    if (thinking || winner) return

    const move = selectedTargets.find((m) => m.tr === r && m.tc === c)
    if (move) {
      const nextBoard = applyMove(board, move)
      const blackKingAlive = nextBoard.some((row) => row.includes('k'))
      sfx.click(soundOn)
      setBoard(nextBoard)
      setSelected(null)
      setHistory((h) => [...h, `You: ${move.uci}`])
      if (!blackKingAlive) {
        setWinner('You win!')
        setStatus('You captured the AI King — Victory!')
        return
      }
      void runAiTurn(nextBoard)
      return
    }

    if (isWhite(board[r][c])) {
      setSelected([r, c])
      sfx.click(soundOn)
    } else {
      setSelected(null)
    }
  }

  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
        <span className="font-mono-code text-xs text-[#2D6DC4]">{status}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setUseClaude((v) => !v)}
            className={cn(
              'font-mono-code cursor-pointer rounded-md border px-2.5 py-1 text-[10px] uppercase',
              useClaude ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]' : 'border-[#9BA1A5]/40 text-[#151515]',
            )}
          >
            {useClaude ? 'Claude AI' : 'Fast AI'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-center gap-4 text-xs">
        <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-emerald-700">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> You (Green)
        </span>
        <span className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-[#FAD13B]/25 px-3 py-1 text-amber-800">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FAD13B]" /> {rival} AI (Yellow)
        </span>
      </div>

      <div className="mx-auto grid aspect-square w-full max-w-[380px] grid-cols-8 overflow-hidden rounded-xl border-2 border-[#2D6DC4] shadow-lg">
        {board.map((row, r) =>
          row.map((piece, c) => {
            const dark = (r + c) % 2 === 1
            const isSel = selected?.[0] === r && selected?.[1] === c
            const isTarget = selectedTargets.some((m) => m.tr === r && m.tc === c)
            const mine = isWhite(piece)
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                className={cn(
                  'relative flex cursor-pointer items-center justify-center text-2xl transition-colors sm:text-3xl',
                  dark ? 'bg-[#1E3A5F]' : 'bg-[#F3EFE6]',
                  isSel && 'bg-emerald-300/60 ring-2 ring-inset ring-emerald-500',
                  isTarget && piece && 'ring-2 ring-inset ring-rose-400',
                  isTarget && !piece && 'ring-2 ring-inset ring-emerald-400/70',
                )}
              >
                <span
                  className={cn(
                    'leading-none select-none',
                    mine
                      ? 'text-emerald-500 [text-shadow:0_1px_2px_rgba(0,0,0,0.65)]'
                      : 'text-[#FAD13B] [text-shadow:0_1px_2px_rgba(0,0,0,0.75)]',
                  )}
                >
                  {GLYPHS[piece] ?? ''}
                </span>
                {isTarget && !piece && <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-xs" />}
              </button>
            )
          }),
        )}
      </div>

      {history.length > 0 && (
        <p className="font-mono-code mt-3 truncate text-[11px] text-[#9BA1A5]">
          Last moves: {history.slice(-6).join(' · ')}
        </p>
      )}
    </div>
  )
}
