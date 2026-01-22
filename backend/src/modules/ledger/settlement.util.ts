type PlayerBalance = {
  playerId: string
  name: string
  netBalance: number
}

type Settlement = {
  fromPlayerId: string
  fromName: string
  toPlayerId: string
  toName: string
  amount: number
}

/**
 * Converts net balances into minimal transactions
 */
export function calculateSettlement(
  players: PlayerBalance[]
): Settlement[] {
  const payers = players
    .filter(p => p.netBalance < 0)
    .map(p => ({ ...p, remaining: -p.netBalance }))

  const receivers = players
    .filter(p => p.netBalance > 0)
    .map(p => ({ ...p, remaining: p.netBalance }))

  const settlements: Settlement[] = []

  let i = 0
  let j = 0

  while (i < payers.length && j < receivers.length) {
    const payer = payers[i]
    const receiver = receivers[j]

    const amount = Math.min(payer.remaining, receiver.remaining)

    settlements.push({
      fromPlayerId: payer.playerId,
      fromName: payer.name,
      toPlayerId: receiver.playerId,
      toName: receiver.name,
      amount
    })

    payer.remaining -= amount
    receiver.remaining -= amount

    if (payer.remaining === 0) i++
    if (receiver.remaining === 0) j++
  }

  return settlements
}
