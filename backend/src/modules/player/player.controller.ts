import { Router } from "express"
import { PlayerService } from "./player.service"

const router = Router()
const playerService = new PlayerService()

// GET CURRENT PLAYER (ME)
router.get("/me/:gameId", async (req, res) => {
  try {
    const player = await playerService.getMyPlayer(
      req.params.gameId
    )
    res.json(player)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})

export default router
