import { Router } from "express"
import { RoundService } from "./round.service"

const router = Router()
const roundService = new RoundService()

// START ROUND
router.post("/start/:gameId", async (req, res) => {
  try {
    const result = await roundService.startRound(req.params.gameId)
    res.json(result)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})

export default router
