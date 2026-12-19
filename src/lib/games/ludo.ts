export const LUDO_MAX_PLAYERS = 4
export const LUDO_TOKENS = 4
export const LUDO_TRACK = 52
export const LUDO_HOME = 57 // -1 = yard, 0..50 = outer steps, 51..56 = home lane, 57 = finished

export const SAFE_GLOBAL = new Set([0, 8, 13, 21, 26, 34, 39, 47])
export const START_OFFSETS = [0, 13, 26, 39] // Red, Green, Yellow, Blue

export interface LudoPlayer {
  name: string
  color: 'red' | 'green' | 'yellow' | 'blue'
  tokens: number[] // length 4, each -1..57
}

export interface LudoState {
  players: LudoPlayer[]
  started: boolean
  turn: number
  dice: number | null
  rollId: number
  canMove: boolean
  winner: number | null
  log: string
}

const COLORS: LudoPlayer['color'][] = ['red', 'green', 'yellow', 'blue']

export function newLudoState(names: string[]): LudoState {
  return {
    players: names.map((name, i) => ({
      name,
      color: COLORS[i % 4],
      tokens: [-1, -1, -1, -1],
    })),
    started: false,
    turn: 0,
    dice: null,
    rollId: 0,
    canMove: false,
    winner: null,
    log: 'Waiting to start…',
  }
}

export function startLudoGame(state: LudoState): LudoState {
  return {
    ...state,
    players: state.players.map((p) => ({ ...p, tokens: [-1, -1, -1, -1] })),
    started: true,
    turn: 0,
    dice: null,
    canMove: false,
    winner: null,
    log: `${state.players[0]?.name ?? 'Player 1'}'s turn — roll the die!`,
  }
}

export function toGlobalStep(playerIdx: number, relStep: number): number | null {
  if (relStep < 0 || relStep > 50) return null
  return (START_OFFSETS[playerIdx] + relStep) % LUDO_TRACK
}

export function getMovableTokens(player: LudoPlayer, dice: number): number[] {
  const movable: number[] = []
  player.tokens.forEach((pos, idx) => {
    if (pos === -1 && dice === 6) movable.push(idx)
    else if (pos >= 0 && pos + dice <= LUDO_HOME) movable.push(idx)
  })
  return movable
}

export function rollLudoDie(state: LudoState, playerIdx: number, value = 1 + Math.floor(Math.random() * 6)): LudoState {
  if (!state.started || state.winner !== null || playerIdx !== state.turn || state.canMove) return state
  const current = state.players[playerIdx]
  const movable = getMovableTokens(current, value)

  if (movable.length === 0) {
    const nextTurn = (playerIdx + 1) % state.players.length
    return {
      ...state,
      dice: value,
      rollId: state.rollId + 1,
      canMove: false,
      turn: nextTurn,
      log: `${current.name} rolled ${value} (no moves) → ${state.players[nextTurn].name}'s turn`,
    }
  }

  return {
    ...state,
    dice: value,
    rollId: state.rollId + 1,
    canMove: true,
    log: `${current.name} rolled ${value} — pick a glowing token!`,
  }
}

export function moveLudoToken(state: LudoState, playerIdx: number, tokenIdx: number): LudoState {
  if (!state.started || state.winner !== null || playerIdx !== state.turn || !state.canMove || !state.dice) return state
  const dice = state.dice
  const players = state.players.map((p) => ({ ...p, tokens: [...p.tokens] }))
  const me = players[playerIdx]
  const pos = me.tokens[tokenIdx]

  if (pos === -1) {
    if (dice !== 6) return state
    me.tokens[tokenIdx] = 0
  } else if (pos + dice <= LUDO_HOME) {
    me.tokens[tokenIdx] = pos + dice
  } else {
    return state
  }

  const newPos = me.tokens[tokenIdx]
  let captured = false
  const globalPos = toGlobalStep(playerIdx, newPos)
  if (globalPos !== null && !SAFE_GLOBAL.has(globalPos)) {
    players.forEach((opp, oi) => {
      if (oi === playerIdx) return
      opp.tokens.forEach((opPos, ti) => {
        if (toGlobalStep(oi, opPos) === globalPos) {
          opp.tokens[ti] = -1
          captured = true
        }
      })
    })
  }

  if (me.tokens.every((t) => t === LUDO_HOME)) {
    return {
      ...state,
      players,
      canMove: false,
      winner: playerIdx,
      log: `🏆 ${me.name} got all 4 tokens home and wins!`,
    }
  }

  const bonus = dice === 6 || captured || newPos === LUDO_HOME
  const nextTurn = bonus ? playerIdx : (playerIdx + 1) % players.length
  const note = captured
    ? `${me.name} cut an opponent! Bonus roll!`
    : dice === 6
      ? `${me.name} rolled 6 — bonus roll!`
      : newPos === LUDO_HOME
        ? `${me.name} reached Home! Bonus roll!`
        : `${players[nextTurn].name}'s turn`

  return {
    ...state,
    players,
    canMove: false,
    turn: nextTurn,
    log: note,
  }
}
