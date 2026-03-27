import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Paper,
  Typography,
} from '@mui/material'
import {
  getRedditRecapHighlights,
  getTopRecentClips,
  type TwitchClip,
  type TwitchVideo,
} from '../twitchApi'

function clipEmbedUrl(clip: TwitchClip): string {
  const parent = window.location.hostname || 'localhost'
  const params = new URLSearchParams({
    clip: clip.id,
    parent,
    autoplay: 'false',
  })
  return `https://clips.twitch.tv/embed?${params.toString()}`
}

function normalizeThumb(url: string): string {
  return url.replace('%{width}', '640').replace('%{height}', '360')
}

export function HighlightsPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [clips, setClips] = useState<TwitchClip[]>([])
  const [recapHighlights, setRecapHighlights] = useState<TwitchVideo[]>([])

  useEffect(() => {
    async function loadClips() {
      setLoading(true)
      setError(null)
      try {
        const [clipData, vodData] = await Promise.all([
          getTopRecentClips(),
          getRedditRecapHighlights(),
        ])
        setClips(clipData)
        setRecapHighlights(vodData)
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Could not load highlights')
      } finally {
        setLoading(false)
      }
    }

    void loadClips()
  }, [])

  return (
    <Box display="grid" gap={2}>
      <Paper sx={{ p: 2, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        <Typography variant="h4">Highlights</Typography>
        <Box display="flex" gap={1}>
          <Button variant="contained" href="/twitch">
            Watch Live
          </Button>
          <Button variant="outlined" component={RouterLink} to="/schedule">
            View Schedule
          </Button>
        </Box>
      </Paper>

      {error && (
        <Paper sx={{ p: 2 }}>
          <Typography color="error">{error}</Typography>
        </Paper>
      )}

      {loading && (
        <Paper sx={{ p: 2 }}>
          <Typography color="text.secondary">Loading highlights...</Typography>
        </Paper>
      )}

      {!loading && !error && (
        <>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              Reddit Recap Highlights
            </Typography>
            {recapHighlights.length === 0 && (
              <Typography color="text.secondary">
                No Twitch highlights found with &quot;reddit recap&quot;.
              </Typography>
            )}
            {recapHighlights.length > 0 && (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Latest 4 saved highlights. Scroll horizontally for dates.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5 }}>
                  {recapHighlights.map((vod) => (
                    <Card key={vod.id} variant="outlined" sx={{ minWidth: 340, flex: '0 0 auto' }}>
                      <CardMedia
                        component="img"
                        image={normalizeThumb(vod.thumbnail_url)}
                        alt={vod.title}
                        sx={{ aspectRatio: '16/9' }}
                      />
                      <CardContent>
                        <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                          {vod.title}
                        </Typography>
                        <Typography color="text.secondary">
                          {new Date(vod.published_at).toLocaleDateString()} • {vod.duration}
                        </Typography>
                        <Button href={vod.url} target="_blank" rel="noreferrer" sx={{ mt: 1 }}>
                          Watch Highlight
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              </>
            )}
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              Top Clips
            </Typography>
            <Box display="grid" gap={1} sx={{ gridTemplateColumns: { md: 'repeat(2,1fr)' } }}>
              {clips.map((clip) => (
                <Card key={clip.id} variant="outlined">
                  <Box
                    component="iframe"
                    src={clipEmbedUrl(clip)}
                    title={clip.title}
                    allowFullScreen
                    loading="lazy"
                    sx={{ width: '100%', aspectRatio: '16/9', border: 0 }}
                  />
                  <CardContent>
                    <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                      {clip.title}
                    </Typography>
                    <Typography color="text.secondary">
                      {clip.view_count.toLocaleString()} views • @{clip.creator_name}
                    </Typography>
                    <Button href={clip.url} target="_blank" rel="noreferrer" sx={{ mt: 1 }}>
                      Open on Twitch
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Paper>
        </>
      )}
    </Box>
  )
}
