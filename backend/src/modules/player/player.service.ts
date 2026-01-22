import { db } from "../../db"
import { players } from "../../db/schema"
import { eq } from "drizzle-orm"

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
}
