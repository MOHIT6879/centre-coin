/**
 * Determines if a player should be auto-dropped
 * Rule:
 * - Same card numbers → dropped
 * - EXCEPT double Ace (1,1)
 */
export function shouldAutoDrop(cardOne: number, cardTwo: number): boolean {
  if (cardOne === 1 && cardTwo === 1) {
    return false // double ace special case
  }

  return cardOne === cardTwo
}

/**
 * Checks if player has double Ace
 */
export function isDoubleAce(cardOne: number, cardTwo: number): boolean {
  return cardOne === 1 && cardTwo === 1
}
/**
 * Draws a card from the deck
 */
export function drawCard(deck: number[]): number {
  if (deck.length === 0) {
    throw new Error("Deck empty")
  }
  return deck.pop()!
}
