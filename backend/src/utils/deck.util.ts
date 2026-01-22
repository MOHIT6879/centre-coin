/**
 * Creates a standard 52-card deck
 * Card values:
 * Ace = 1
 * 2–10 = face value
 * Jack = 11
 * Queen = 12
 * King = 13
 */
export function createDeck(): number[] {
  const deck: number[] = []

  for (let value = 1; value <= 13; value++) {
    for (let suit = 0; suit < 4; suit++) {
      deck.push(value)
    }
  }

  return deck
}
