import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { api } from "../services/api"

type SettlementItem = {
  fromName: string
  toName: string
  amount: number
}

export default function Settlement() {
  const { gameId } = useParams()
  const navigate = useNavigate()

  const [settlement, setSettlement] = useState<SettlementItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function load() {
      try {
        const data = await api<SettlementItem[]>(
          `/ledger/settlement/${gameId}`
        )
        setSettlement(data)
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [gameId])

  if (loading) {
    return <p className="p-4">Calculating settlement…</p>
  }

  if (error) {
    return <p className="p-4 text-red-400">{error}</p>
  }

  return (
    <div className="min-h-screen flex flex-col items-center p-4">
      <h2 className="text-2xl font-bold mb-6">
        Settlement
      </h2>

      {settlement.length === 0 ? (
        <p className="text-emerald-400">
          Everyone is settled 🎉
        </p>
      ) : (
        <div className="w-full max-w-md space-y-4">
          {settlement.map((s, i) => (
            <div
              key={i}
              className="bg-zinc-800 rounded-lg p-4 flex justify-between items-center
           glass shadow-md hover:scale-[1.02] transition-transform"
            >
              <div>
                <p className="text-sm text-zinc-400">
                  Pay
                </p>
                <p className="font-semibold">
                  {s.fromName}
                </p>
              </div>

              <div className="text-center">
                <p className="text-xl font-bold text-emerald-400">
                  ₹{s.amount}
                </p>
                <p className="text-xs text-zinc-400">
                  via PhonePe
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm text-zinc-400">
                  To
                </p>
                <p className="font-semibold">
                  {s.toName}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => navigate("/")}
        className="mt-8 px-6 py-3 rounded-lg bg-emerald-600"
      >
        Play Again
      </button>
    </div>
  )
}
