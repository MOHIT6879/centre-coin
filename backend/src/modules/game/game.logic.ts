/**
 * Returns next active player index (skips dropped players)
 */
export function getNextTurnIndex(
  current: number,
  droppedMap: boolean[]
): number {
  let next = current

  do {
    next = (next + 1) % droppedMap.length
  } while (droppedMap[next])

  return next
}

/**
 * Determines challenge result
 */
export function evaluateChallenge(
  cardOne: number,
  cardTwo: number,
  drawnCard: number
): "WIN" | "LOSE" | "AUTO_WIN" {
  // Double Ace → auto win
  if (cardOne === 1 && cardTwo === 1) {
    return "AUTO_WIN"
  }

  const low = Math.min(cardOne, cardTwo)
  const high = Math.max(cardOne, cardTwo)

  if (drawnCard > low && drawnCard < high) {
    return "WIN"
  }

  return "LOSE"
}
