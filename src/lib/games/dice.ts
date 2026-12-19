export const DICE_TARGET = 50
export const DICE_MAX_PLAYERS = 4

export interface DicePlayer {
  name: string
  score: number
}

export interface DiceState {
  players: DicePlayer[]
  started: boolean
  turn: number
  turnTotal: number
  lastRoll: number | null
  rollId: number
  winner: number | null
  log: string
}

export function newDiceState(names: string[]): DiceState {
  return {
    players: names.map((name) => ({ name, score: 0 })),
    started: false,
    turn: 0,
    turnTotal: 0,
    lastRoll: null,
    rollId: 0,
    winner: null,
    log: 'Waiting to start…',
  }
}

export function startDiceGame(state: DiceState): DiceState {
  return {
    ...state,
    players: state.players.map((p) => ({ ...p, score: 0 })),
    started: true,
    turn: 0,
    turnTotal: 0,
    lastRoll: null,
    winner: null,
    log: `${state.players[0]?.name ?? 'Player 1'} rolls first`,
  }
}

const canAct = (state: DiceState, player: number) =>
  state.started && state.winner === null && player === state.turn

export function rollDie(state: DiceState, player: number, value = 1 + Math.floor(Math.random() * 6)): DiceState {
  if (!canAct(state, player)) return state
  const players = state.players.map((p) => ({ ...p }))
  const name = players[player].name
  const base = { ...state, players, lastRoll: value, rollId: state.rollId + 1 }

  if (value === 1) {
    return {
      ...base,
      turnTotal: 0,
      turn: (player + 1) % players.length,
      log: `${name} rolled a 1 — turn points lost!`,
    }
  }

  const turnTotal = state.turnTotal + value
  if (players[player].score + turnTotal >= DICE_TARGET) {
    players[player].score += turnTotal
    return { ...base, turnTotal: 0, winner: player, log: `${name} rolled ${value} and reached ${DICE_TARGET}!` }
  }
  return { ...base, turnTotal, log: `${name} rolled ${value}` }
}

export function holdTurn(state: DiceState, player: number): DiceState {
  if (!canAct(state, player) || state.turnTotal === 0) return state
  const players = state.players.map((p) => ({ ...p }))
  players[player].score += state.turnTotal
  const name = players[player].name
  return {
    ...state,
    players,
    turnTotal: 0,
    turn: (player + 1) % players.length,
    log: `${name} banked ${state.turnTotal} points`,
  }
}
