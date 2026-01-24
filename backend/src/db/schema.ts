import {
  pgTable,
  uuid,
  integer,
  varchar,
  timestamp,
  boolean,
  text
} from "drizzle-orm/pg-core"

/* =========================
   GAMES TABLE
========================= */
export const games = pgTable("games", {
  id: uuid("id").defaultRandom().primaryKey(),

  fixedBet: integer("fixed_bet").notNull(),

  poolAmount: integer("pool_amount").notNull(),

  // index of player whose turn it is
  currentTurn: integer("current_turn").notNull(),

  // ACTIVE | SETTLEMENT
  status: varchar("status", { length: 20 })
    .notNull()
    .default("ACTIVE"),

  createdAt: timestamp("created_at").defaultNow().notNull()
})
/* =========================
   PLAYERS TABLE
========================= */
export const players = pgTable("players", {
  id: uuid("id").defaultRandom().primaryKey(),

  gameId: uuid("game_id")
    .notNull()
    .references(() => games.id),

  name: varchar("name", { length: 50 }).notNull(),

  // Card values: 1–13
  cardOne: integer("card_one"),
  cardTwo: integer("card_two"),

  // Same card (except AA) => dropped
  dropped: boolean("dropped").default(false).notNull(),

  // 💰 Ledger value (core of settlement logic)
  // +ve → receives money
  // -ve → pays money
  netBalance: integer("net_balance").notNull().default(0),

  // Turn order position (0,1,2...)
  position: integer("position").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  token: text("token").notNull().unique(),

})
/* =========================
   ROUNDS TABLE
========================= */
export const rounds = pgTable("rounds", {
  id: uuid("id").defaultRandom().primaryKey(),

  gameId: uuid("game_id")
    .notNull()
    .references(() => games.id),

  // Remaining deck (example: [1,3,5,13...])
  deck: integer("deck").array().notNull(),

  // Who starts this round (fair rotation)
  startingPlayerPosition: integer("starting_player_position").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull()
})

export type Game = typeof games.$inferSelect
export type Player = typeof players.$inferSelect
export type Round = typeof rounds.$inferSelect
