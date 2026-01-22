import { useParams, useNavigate } from "react-router-dom"
import { api } from "../services/api"
import { useState } from "react"

function Lobby() {
  const { gameId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function startGame() {
    try {
      setLoading(true)
      setError("")

      await api(`/game/start/${gameId}`, {
        method: "POST"
      })

      navigate(`/game/${gameId}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: 16, maxWidth: 420, margin: "0 auto" }}>
      <h2>Lobby</h2>
      <p>Game ID:</p>
      <code>{gameId}</code>

      <div style={{ marginTop: 16 }}>
        <button disabled={loading} onClick={startGame}>
          Start Game
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  )
}

export default Lobby
