import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import './App.css'

const API_KEY = import.meta.env.VITE_NEWS_API_KEY
const NEWS_ENDPOINT = 'https://newsapi.org/v2/top-headlines'
const IS_LOCALHOST = window.location.hostname === 'localhost'

function formatPublishedDate(value) {
  if (!value) {
    return 'Date unavailable'
  }

  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function filterArticles(articles, searchTerm) {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase()

  if (!normalizedSearchTerm) {
    return articles
  }

  return articles.filter((article) => {
    const title = article.title?.toLowerCase() ?? ''
    const description = article.description?.toLowerCase() ?? ''

    return (
      title.includes(normalizedSearchTerm) ||
      description.includes(normalizedSearchTerm)
    )
  })
}

function App() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (IS_LOCALHOST && !API_KEY) {
      setError('Add your NewsAPI key to the news-app/.env file and restart the dev server.')
      setLoading(false)
      return
    }

    async function loadArticles() {
      try {
        const response = IS_LOCALHOST
          ? await axios.get(NEWS_ENDPOINT, {
              params: {
                country: 'us',
                apiKey: API_KEY,
              },
            })
          : await axios.get('/api/news', {
              params: {
                country: 'us',
              },
            })

        const nextArticles = (response.data.articles || []).filter(
          (article) => article.title,
        )

        setArticles(nextArticles)
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            requestError.message ||
            'Unable to load articles right now.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadArticles()
  }, [])

  const filteredArticles = filterArticles(articles, searchTerm)
  const featuredArticle = filteredArticles[0]
  const remainingArticles = filteredArticles.slice(1)

  return (
    <Box className="app-shell">
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="overline" className="eyebrow">
              Deployment Lab
            </Typography>
            <Typography variant="h2" component="h1" className="page-title">
              React News App
            </Typography>
            <Typography variant="body1" className="page-copy">
              Live headlines from NewsAPI with a simple search and a clean article layout.
            </Typography>
          </Box>

          {IS_LOCALHOST && !API_KEY ? (
            <Alert severity="warning">Add your API key to news-app/.env, then restart the dev server.</Alert>
          ) : null}

          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Search articles"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by title or description"
            fullWidth
            disabled={loading || !articles.length}
          />

          {loading ? (
            <Box className="loading-state">
              <CircularProgress />
              <Typography>Loading headlines...</Typography>
            </Box>
          ) : null}

          {!loading && !error && featuredArticle ? (
            <Box
              className="featured-story"
              sx={{
                backgroundImage: `linear-gradient(180deg, rgba(24, 22, 18, 0.1), rgba(24, 22, 18, 0.82)), url(${featuredArticle.urlToImage || ''})`,
              }}
            >
              <Stack spacing={2} className="featured-content">
                <Chip
                  label={featuredArticle.source?.name || 'Top story'}
                  sx={{ alignSelf: 'flex-start' }}
                />
                <Typography variant="h3" component="h2" className="featured-title">
                  {featuredArticle.title}
                </Typography>
                <Typography variant="body1" className="featured-copy">
                  {featuredArticle.description || 'Open the full article to read more.'}
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button
                    variant="contained"
                    color="inherit"
                    href={featuredArticle.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Read full story
                  </Button>
                  <Typography variant="body2" className="featured-date">
                    {formatPublishedDate(featuredArticle.publishedAt)}
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          ) : null}

          {!loading && !error && !filteredArticles.length ? (
            <Alert severity="info">No articles matched your search.</Alert>
          ) : null}

          <Grid container spacing={3}>
            {remainingArticles.map((article) => (
              <Grid size={{ xs: 12, md: 6, xl: 4 }} key={article.url || article.title}>
                <Card className="article-card">
                  {article.urlToImage ? (
                    <CardMedia
                      component="img"
                      height="220"
                      image={article.urlToImage}
                      alt={article.title}
                    />
                  ) : (
                    <Box className="image-fallback">No image available</Box>
                  )}
                  <CardContent>
                    <Stack spacing={1.5}>
                      <Typography variant="overline" className="article-source">
                        {article.source?.name || 'Unknown source'}
                      </Typography>
                      <Typography variant="h5" component="h3" className="article-title">
                        {article.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {article.description || 'Open the article to read more.'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatPublishedDate(article.publishedAt)}
                      </Typography>
                    </Stack>
                  </CardContent>
                  <CardActions>
                    <Button href={article.url} target="_blank" rel="noreferrer">
                      Open article
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Box>
  )
}

export default App
