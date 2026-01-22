export type CreateGameInput = {
  fixedBet: number
  playerName: string
}

export type JoinGameInput = {
  gameId: string
  playerName: string
}
