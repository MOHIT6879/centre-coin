import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { api } from "../services/api"

function Home() {
  const navigate = useNavigate()

  const [name, setName] = useState("")
  const [fixedBet, setFixedBet] = useState(20)
  const [joinGameId, setJoinGameId] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function createGame() {
    try {
      setLoading(true)
      setError("")

      const game = await api<{ id: string }>("/game/create", {
        method: "POST",
        body: JSON.stringify({
          fixedBet,
          playerName: name
        })
      })

      navigate(`/lobby/${game.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function joinGame() {
    try {
      setLoading(true)
      setError("")

      await api("/game/join", {
        method: "POST",
        body: JSON.stringify({
          gameId: joinGameId,
          playerName: name
        })
      })

      navigate(`/lobby/${joinGameId}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: 16, maxWidth: 420, margin: "0 auto" }}>
      <h2>Centre Coin</h2>

      <label>Name</label>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Your name"
        style={{ width: "100%", marginBottom: 12 }}
      />

      <hr />

      <h3>Create Game</h3>
      <label>Fixed Bet (₹)</label>
      <input
        type="number"
        value={fixedBet}
        onChange={e => setFixedBet(Number(e.target.value))}
        style={{ width: "100%", marginBottom: 12 }}
      />

      <button disabled={loading || !name} onClick={createGame}>
        Create Game
      </button>

      <hr />

      <h3>Join Game</h3>
      <input
        value={joinGameId}
        onChange={e => setJoinGameId(e.target.value)}
        placeholder="Game ID"
        style={{ width: "100%", marginBottom: 12 }}
      />

      <button disabled={loading || !name} onClick={joinGame}>
        Join Game
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  )
}

export default Home
