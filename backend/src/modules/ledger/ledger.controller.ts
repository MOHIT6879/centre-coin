import { Router } from "express"
import { LedgerService } from "./ledger.service"

const router = Router()
const ledgerService = new LedgerService()

// GET SETTLEMENT
router.get("/settlement/:gameId", async (req, res) => {
  try {
    const settlement = await ledgerService.getSettlement(
      req.params.gameId
    )
    res.json(settlement)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})

export default router
