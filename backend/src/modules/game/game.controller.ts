import { Router } from "express"
import { GameService } from "./game.service"

const router = Router()
const gameService = new GameService()

// CREATE GAME
router.post("/create", async (req, res) => {
  try {
    const game = await gameService.createGame(req.body)
    res.json(game)
  } catch (err: any) {
    console.error("CREATE GAME ERROR:", err) // 🔥 ADD THIS
    res.status(400).json({
      error: err.message,
      stack: err.stack // 🔥 TEMPORARY
    })
  }
})

// JOIN GAME
router.post("/join", async (req, res) => {
  try {
    const player = await gameService.joinGame(req.body)
    res.json(player)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})

// START GAME
router.post("/start/:gameId", async (req, res) => {
  try {
    const result = await gameService.startGame(req.params.gameId)
    res.json(result)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})

// DROP TURN
router.post("/drop", async (req, res) => {
  try {
    const { gameId, playerId } = req.body

    const result = await gameService.drop(gameId, playerId)
    res.json(result)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})

// GET GAME STATE
router.get("/state/:gameId", async (req, res) => {
  try {
    const game = await gameService.getGameState(
      req.params.gameId
    )
    res.json(game)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})


// CHALLENGE TURN
router.post("/challenge", async (req, res) => {
  try {
    const { gameId, playerId, amount } = req.body

    const result = await gameService.challenge(
      gameId,
      playerId,
      amount
    )

    res.json(result)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})


export default router
