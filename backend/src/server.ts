import http from "http"
import { app } from "./app"

const PORT = process.env.PORT || 4000

const server = http.createServer(app)

server.listen(PORT, () => {
  console.log(`🚀 Centre Coin backend running on port ${PORT}`)
  console.log("RENDER DB URL:", process.env.DATABASE_URL)
})
