import { db } from "../../db"
import { players } from "../../db/schema"
import { eq } from "drizzle-orm"
import { calculateSettlement } from "./settlement.util"

export class LedgerService {
  applyWin(netBalance: number, amount: number): number {
    return netBalance + amount
  }

  applyLoss(netBalance: number, amount: number): number {
    return netBalance - amount
  }
  async getSettlement(gameId: string) {
    const gamePlayers = await db
      .select()
      .from(players)
      .where(eq(players.gameId, gameId))

    const balances = gamePlayers.map(p => ({
      playerId: p.id,
      name: p.name,
      netBalance: p.netBalance
    }))

    return calculateSettlement(balances)
  }
}



  
