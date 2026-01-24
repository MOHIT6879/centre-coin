import { db } from "../../db"
import { players } from "../../db/schema"
import { eq ,and } from "drizzle-orm"
import crypto from "crypto"

function generatePlayerToken() {
  return crypto.randomBytes(16).toString("hex")
}


export class PlayerService {
  async getMyPlayer(gameId: string) {
    const player = await db
      .select()
      .from(players)
      .where(eq(players.gameId, gameId))
      .orderBy(players.createdAt)
      .then(res => res[res.length - 1])

    if (!player) throw new Error("Player not found")

    return {
      id: player.id,
      name: player.name,
      cardOne: player.cardOne,
      cardTwo: player.cardTwo,
      dropped: player.dropped,
      netBalance: player.netBalance,
      position: player.position
    }
  }
  async getPlayerByToken(gameId: string, token: string) {
  if (!token) {
    throw new Error("Player token missing")
  }

  const player = await db
  .select()
  .from(players)
  .where(
    and(
      eq(players.gameId, gameId),
      eq(players.token, token)
    )
  )
  .then((res) => res[0])


  if (!player) {
    throw new Error("Invalid player token")
  }

  return player
}

  
}
export { generatePlayerToken }

