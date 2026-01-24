import { db } from "../../db"
import { games, players } from "../../db/schema"
import { CreateGameInput, JoinGameInput } from "./game.types"
import { eq } from "drizzle-orm"
import { rounds } from "../../db/schema"
import { getNextTurnIndex, evaluateChallenge } from "./game.logic"
import { drawCard } from "../round/round.logic"
import { LedgerService } from "../ledger/ledger.service"
import { RoundService } from "../round/round.service"
import { generatePlayerToken } from "../player/player.service"


import { PlayerService } from "../player/player.service"

const playerService = new PlayerService()

export class GameService {
  // 1️⃣ Create Game
  async createGame(input: CreateGameInput) {
    const [game] = await db
      .insert(games)
      .values({
        fixedBet: input.fixedBet,
        poolAmount: 0,
        currentTurn: 0,
        status: "ACTIVE"
      })
      .returning()

    const playerToken = generatePlayerToken()

    const [player] = await db.insert(players).values({
    gameId: game.id,
    name: input.playerName,
    position: 0,
    netBalance: 0,
    dropped: false,
    token: playerToken
    }).returning()

    return {
    gameId: game.id,
    playerId: player.id,
    playerToken
    }
  }

  // 2️⃣ Join Game
  async joinGame(input: JoinGameInput) {
    const existingPlayers = await db
      .select()
      .from(players)
      .where(eq(players.gameId, input.gameId))

    if (!existingPlayers) {
      throw new Error("Game not found")
    }

    const position = existingPlayers.length

    const playerToken = generatePlayerToken()

    const [player] = await db
      .insert(players)
      .values({
        gameId: input.gameId,
        name: input.playerName,
        position,
        netBalance: 0,
        dropped: false,
        token: playerToken
      })
      .returning()

    return {
      playerId: player.id,
      playerToken,
      gameId: input.gameId
    }

  }
  private roundService = new RoundService()

  // 3️⃣ Start Game (Initialize Pool & Ledger)
  async startGame(gameId: string) {
  const game = await db
    .select()
    .from(games)
    .where(eq(games.id, gameId))
    .then(res => res[0])

  if (!game) throw new Error("Game not found")

  const gamePlayers = await db
    .select()
    .from(players)
    .where(eq(players.gameId, gameId))

  if (gamePlayers.length < 2) {
    throw new Error("At least 2 players required")
  }

  const poolAmount = game.fixedBet * gamePlayers.length

  // Everyone pays fixed bet virtually
  for (const player of gamePlayers) {
    await db
      .update(players)
      .set({ netBalance: -game.fixedBet })
      .where(eq(players.id, player.id))
  }

  await db
    .update(games)
    .set({ poolAmount })
    .where(eq(games.id, gameId))

  // 🔥 CRITICAL FIX: start first round
  await this.roundService.startRound(gameId)

  return {
    message: "Game started",
    poolAmount
  }
}
  async getGameState(gameId: string) {
  const game = await db
    .select()
    .from(games)
    .where(eq(games.id, gameId))
    .then(res => res[0])

  if (!game) throw new Error("Game not found")

  return {
    poolAmount: game.poolAmount,
    currentTurn: game.currentTurn,
    status: game.status
  }
}

  private ledger = new LedgerService()


  // DROP ACTION
  async drop(gameId: string, playerToken: string) {
  const player = await playerService.getPlayerByToken(
    gameId,
    playerToken
  )

  const gamePlayers = await db
    .select()
    .from(players)
    .where(eq(players.gameId, gameId))
    .orderBy(players.position)

  const droppedMap = gamePlayers.map(p => p.dropped)

  await db
    .update(players)
    .set({ dropped: true })
    .where(eq(players.id, player.id))

  const game = await db
    .select()
    .from(games)
    .where(eq(games.id, gameId))
    .then(res => res[0])

  const nextTurn = getNextTurnIndex(game.currentTurn, droppedMap)

  await db
    .update(games)
    .set({ currentTurn: nextTurn })
    .where(eq(games.id, gameId))

  return { message: "Player dropped", nextTurn }
}

  async challenge(gameId: string, playerToken: string, amount: number)
 {
  const game = await db
    .select()
    .from(games)
    .where(eq(games.id, gameId))
    .then(res => res[0])

  if (!game) throw new Error("Game not found")
  if (amount > game.poolAmount) {
    throw new Error("Bet exceeds pool")
  }

  const round = await db
    .select()
    .from(rounds)
    .where(eq(rounds.gameId, gameId))
    .orderBy(rounds.createdAt)
    .then(res => res[res.length - 1])
  if (!round) {
    throw new Error("Round not started")
  }

  const player = await playerService.getPlayerByToken(
  gameId,
  playerToken
)

  const drawnCard = drawCard(round.deck)

  const result = evaluateChallenge(
    player.cardOne!,
    player.cardTwo!,
    drawnCard
  )

  let poolAmount = game.poolAmount
  let netBalance = player.netBalance

  if (result === "WIN" || result === "AUTO_WIN") {
    poolAmount -= amount
    netBalance = this.ledger.applyWin(netBalance, amount)
  } else {
    poolAmount += amount
    netBalance = this.ledger.applyLoss(netBalance, amount)
  }

  // Update deck
  await db
    .update(rounds)
    .set({ deck: round.deck })
    .where(eq(rounds.id, round.id))

  // Update player & game
  await db
    .update(players)
    .set({ netBalance })
    .where(eq(players.id, player.id))

  // Fetch players to calculate next turn
  const gamePlayers = await db
    .select()
    .from(players)
    .where(eq(players.gameId, gameId))
    .orderBy(players.position)

  const droppedMap = gamePlayers.map(p => p.dropped)

  // Determine next turn
  const nextTurn = getNextTurnIndex(game.currentTurn, droppedMap)

  // ✅ ROUND END CHECK (minimal safe rule)
  const activePlayers = gamePlayers.filter(p => !p.dropped)

  if (activePlayers.length <= 1 && poolAmount > 0) {
    await this.roundService.startRound(gameId)
  }

  // Update game state
  await db
    .update(games)
    .set({
      poolAmount,
      currentTurn: poolAmount === 0 ? game.currentTurn : nextTurn,
      status: poolAmount === 0 ? "SETTLEMENT" : "ACTIVE"
    })
    .where(eq(games.id, gameId))

  return {
    result,
    drawnCard,
    poolAmount,
    nextTurn
  }
}
}
