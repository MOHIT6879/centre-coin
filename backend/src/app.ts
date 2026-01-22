import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { db } from "./db"
import { games } from "./db/schema"
import gameRoutes from "./modules/game/game.controller"
import roundRoutes from "./modules/round/round.controller"
import ledgerRoutes from "./modules/ledger/ledger.controller"
import playerRoutes from "./modules/player/player.controller"

dotenv.config()

export const app = express()

app.use(cors())
app.use(express.json())


app.get("/health", (_, res) => {
  res.json({ status: "OK" })
})
app.use("/game", gameRoutes)
app.use("/round", roundRoutes)
app.use("/ledger", ledgerRoutes)
app.use("/player", playerRoutes)




app.get("/db-test", async (_, res) => {
  try {
    const [game] = await db
      .insert(games)
      .values({
        fixedBet: 20,
        poolAmount: 0,
        currentTurn: 0,
        status: "ACTIVE"
      })
      .returning()

    res.json({
      message: "DB insert successful",
      game
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "DB test failed" })
  }
})

