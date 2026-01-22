import { db } from "../../db"
import { games, players, rounds } from "../../db/schema"
import { createDeck } from "../../utils/deck.util"
import { shuffleDeck } from "../../utils/shuffle.util"
import { shouldAutoDrop } from "./round.logic"
import { eq } from "drizzle-orm"

export class RoundService {
  async startRound(gameId: string) {
    // 1️⃣ Fetch game
    const game = await db
      .select()
      .from(games)
      .where(eq(games.id, gameId))
      .then(res => res[0])

    if (!game) throw new Error("Game not found")

    // 2️⃣ Fetch players (ordered by position)
    const gamePlayers = await db
      .select()
      .from(players)
      .where(eq(players.gameId, gameId))
      .orderBy(players.position)

    if (gamePlayers.length < 2) {
      throw new Error("At least 2 players required")
    }

    // 3️⃣ Create & shuffle deck
    let deck = createDeck()
    deck = shuffleDeck(deck)

    // 4️⃣ Deal cards
    for (const player of gamePlayers) {
      const cardOne = deck.pop()!
      const cardTwo = deck.pop()!

      const dropped = shouldAutoDrop(cardOne, cardTwo)

      await db
        .update(players)
        .set({
          cardOne,
          cardTwo,
          dropped
        })
        .where(eq(players.id, player.id))
    }

    // 5️⃣ Decide starting player (round-robin fairness)
    const startingPlayerPosition =
      (game.currentTurn + 1) % gamePlayers.length

    // 6️⃣ Store round with remaining deck
    const [round] = await db
      .insert(rounds)
      .values({
        gameId,
        deck,
        startingPlayerPosition
      })
      .returning()

    // 7️⃣ Update game current turn
    await db
      .update(games)
      .set({ currentTurn: startingPlayerPosition })
      .where(eq(games.id, gameId))

    return {
      message: "Round started",
      roundId: round.id,
      startingPlayerPosition
    }
  }
}
