import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const app = express()
const port = process.env.PORT || 3000
const apiKey = process.env.VITE_NEWS_API_KEY || process.env.NEWS_API_KEY
const distPath = path.join(__dirname, 'dist')

app.get('/api/news', async (request, response) => {
  if (!apiKey) {
    response.status(500).json({
      message: 'Missing NewsAPI key on the server.',
    })
    return
  }

  const country = request.query.country || 'us'

  try {
    const newsResponse = await fetch(
      `https://newsapi.org/v2/top-headlines?country=${country}&apiKey=${apiKey}`,
    )
    const data = await newsResponse.json()

    if (!newsResponse.ok) {
      response.status(newsResponse.status).json({
        message: data.message || 'Unable to load articles right now.',
      })
      return
    }

    response.json(data)
  } catch {
    response.status(500).json({
      message: 'Unable to load articles right now.',
    })
  }
})

app.use(express.static(distPath))

app.get('/{*path}', (_request, response) => {
  response.sendFile(path.join(distPath, 'index.html'))
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})