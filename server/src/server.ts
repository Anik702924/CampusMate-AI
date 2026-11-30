import 'dotenv/config'
import { app } from './app'
import { connectDatabase } from './config/db'

const port = Number(process.env.PORT || 5000)

async function start() {
  try {
    await connectDatabase()
  } catch (error) {
    console.warn(`Database unavailable: ${error instanceof Error ? error.message : error}`)
  }
  app.listen(port, () => console.log(`CampusMate API listening on http://localhost:${port}`))
}

start().catch(error => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
