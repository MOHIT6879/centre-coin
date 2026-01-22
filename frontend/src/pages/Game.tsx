import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { api } from "../services/api"
import Card from "../components/cards/Card"

type GameState = {
  poolAmount: number
  currentTurn: number
  status: string
}

type PlayerState = {
  id: string
  name: string
  cardOne: number | null
  cardTwo: number | null
  dropped: boolean
  netBalance: number
}

type ChallengeResult = {
  result: "WIN" | "LOSE" | "AUTO_WIN"
  drawnCard: number
  poolAmount: number
}

export default function Game() {
  const { gameId } = useParams()
  const navigate = useNavigate()

  const [game, setGame] = useState<GameState | null>(null)
  const [player, setPlayer] = useState<PlayerState | null>(null)
  const [challengeResult, setChallengeResult] =
    useState<ChallengeResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function loadState() {
    const g = await api<GameState>(`/game/state/${gameId}`)
    const p = await api<PlayerState>(`/player/me/${gameId}`)

    setGame(g)
    setPlayer(p)

    if (g.status === "SETTLEMENT") {
      navigate(`/settlement/${gameId}`)
    }
  }

  useEffect(() => {
    loadState().catch(e => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function drop() {
    if (!player) return
    try {
      setLoading(true)
      await api("/game/drop", {
        method: "POST",
        body: JSON.stringify({
          gameId,
          playerId: player.id
        })
      })
      await loadState()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function challenge() {
    if (!player || !game) return
    try {
      setLoading(true)
      setChallengeResult(null)

      const result = await api<ChallengeResult>(
        "/game/challenge",
        {
          method: "POST",
          body: JSON.stringify({
            gameId,
            playerId: player.id,
            amount: 20
          })
        }
      )

      setChallengeResult(result)

      setGame(prev =>
        prev ? { ...prev, poolAmount: result.poolAmount } : prev
      )

      await loadState()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (!game || !player) {
    return <p className="p-4">Loading…</p>
  }

  const isWin =
    challengeResult?.result === "WIN" ||
    challengeResult?.result === "AUTO_WIN"

  return (
    <div className="min-h-screen flex flex-col items-center p-4
  bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900">
      {/* Pool */}
      <div className="mb-6 px-6 py-3 rounded-xl glass shadow-lg">
        <p className="text-sm text-zinc-400">Total Pool</p>
        <p className="text-2xl font-bold text-emerald-400">
          ₹{game.poolAmount}
        </p>
      </div>

      {/* Player Cards */}
      <div className="flex gap-4 mb-6">
        <Card
          value={player.cardOne}
          highlight={isWin ? "win" : null}
        />
        <Card
          value={player.cardTwo}
          highlight={isWin ? "win" : null}
        />
      </div>

      {/* Draw Result Text */}
      {challengeResult && (
        <div className="mb-4 text-center">
          <p className="text-lg">
            Drawn Card:{" "}
            <span className="font-bold">
              {challengeResult.drawnCard}
            </span>
          </p>
          <p
            className={`font-semibold ${
              isWin ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {challengeResult.result.replace("_", " ")}
          </p>
        </div>
      )}

      {/* Drawn Card Visual */}
      {challengeResult && (
        <div className="mt-2 mb-6 flex justify-center">
          <Card
            value={challengeResult.drawnCard}
            highlight={isWin ? "win" : "lose"}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-4 w-full max-w-xs">
        <button
          className="flex-1 py-3 rounded-lg
  transition-all duration-200
  active:scale-95
  hover:brightness-110
  disabled:opacity-40"
          disabled={player.dropped || loading}
          onClick={drop}
        >
          DROP
        </button>

        <button
          className="flex-1 py-3 rounded-lg
  transition-all duration-200
  active:scale-95
  hover:brightness-110
  disabled:opacity-40"
          disabled={player.dropped || loading}
          onClick={challenge}
        >
          CHALLENGE ₹20
        </button>
      </div>

      {/* Status */}
      {player.dropped && (
        <p className="mt-4 text-sm text-yellow-400">
          You have dropped this round
        </p>
      )}

      {error && (
        <p className="mt-4 text-sm text-red-400">{error}</p>
      )}
    </div>
  )
}
