import { drizzle } from "drizzle-orm/node-postgres"
import pg from "pg"
import dotenv from "dotenv"

dotenv.config()

const { Pool } = pg

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
})

pool.on("connect", client => {
  client.query(`SET search_path TO public`)
})

export const db = drizzle(pool)