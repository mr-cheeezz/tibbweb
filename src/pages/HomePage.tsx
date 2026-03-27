import { useEffect, useMemo, useState } from 'react'
import { Box, Button, Card, CardContent, Chip, Paper, Stack, Typography } from '@mui/material'
import FacebookIcon from '@mui/icons-material/Facebook'
import ForumIcon from '@mui/icons-material/Forum'
import GraphicEqIcon from '@mui/icons-material/GraphicEq'
import InstagramIcon from '@mui/icons-material/Instagram'
import LiveTvIcon from '@mui/icons-material/LiveTv'
import MusicNoteIcon from '@mui/icons-material/MusicNote'
import RedditIcon from '@mui/icons-material/Reddit'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import TwitterIcon from '@mui/icons-material/Twitter'
import YouTubeIcon from '@mui/icons-material/YouTube'
import { siteConfig } from '../siteConfig'
import { getScheduleSegments, type TwitchScheduleSegment } from '../twitchApi'

const highlightCards = [
  { title: 'Roblox Sessions', copy: 'Main game streams and queue games.', tag: 'Streams' },
  { title: 'Viewer Queue', copy: 'Play with chat in community lobbies.', tag: 'Queue' },
  { title: 'Highlights', copy: 'Top clips from recent streams.', tag: 'Clips' },
]

function formatLocalDate(iso: string): string {
  return new Date(iso).toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

type HomePageProps = {
  isLive: boolean
}

const socialProfiles = [
  { path: '/discord', name: 'Discord', username: 'discord.gg/tibb12', icon: <ForumIcon /> },
  { path: '/reddit', name: 'Reddit', username: 'r/Tibb12', icon: <RedditIcon /> },
  { path: '/twitter', name: 'Twitter', username: '@tibb12ttv', icon: <TwitterIcon /> },
  { path: '/youtube', name: 'YouTube', username: '@tibb12', icon: <YouTubeIcon /> },
  { path: '/instagram', name: 'Instagram', username: '@tibb12', icon: <InstagramIcon /> },
  { path: '/facebook', name: 'Facebook', username: 'tibb12', icon: <FacebookIcon /> },
  { path: '/tiktok', name: 'TikTok', username: '@tibb12', icon: <MusicNoteIcon /> },
  { path: '/kick', name: 'Kick', username: 'kick.com/tibb', icon: <LiveTvIcon /> },
  { path: '/twitch', name: 'Twitch', username: 'twitch.tv/tibb12', icon: <LiveTvIcon /> },
  { path: '/roblox', name: 'Roblox', username: '@tibb12_TTV', icon: <SportsEsportsIcon /> },
  { path: '/spotify', name: 'Spotify', username: 'open.spotify.com', icon: <GraphicEqIcon /> },
] as const

export function HomePage({ isLive }: HomePageProps) {
  const [scheduleLoading, setScheduleLoading] = useState(true)
  const [scheduleError, setScheduleError] = useState<string | null>(null)
  const [schedule, setSchedule] = useState<TwitchScheduleSegment[]>([])
  const embedParent = window.location.hostname || 'localhost'

  const upcoming = useMemo(() => {
    const now = Date.now()
    return schedule
      .filter((segment) => new Date(segment.start_time).getTime() >= now)
      .slice(0, 3)
  }, [schedule])

  useEffect(() => {
    async function loadSchedule() {
      setScheduleLoading(true)
      setScheduleError(null)
      try {
        const segments = await getScheduleSegments()
        setSchedule(segments)
      } catch (error) {
        setScheduleError(error instanceof Error ? error.message : 'Could not load schedule')
      } finally {
        setScheduleLoading(false)
      }
    }

    void loadSchedule()
  }, [])

  return (
    <Box display="grid" gap={2}>
      <Paper sx={{ p: 2, display: 'grid', gap: 2, gridTemplateColumns: { md: '1.2fr 0.9fr' } }}>
        <Box>
          <Typography variant="h3">Tibb12</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Twitch streams, schedule, and highlights.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 2 }}>
            <Button variant="contained" href="/twitch">
              {isLive ? 'Watch Live' : 'Follow on Twitch'}
            </Button>
            <Button variant="outlined" href="/discord">
              Join Discord
            </Button>
            <Button variant="outlined" href="#social-links">
              Follow on Socials
            </Button>
          </Stack>
        </Box>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="overline" color="text.secondary">
            Twitch
          </Typography>
          <Typography variant="h6">Today</Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5, color: 'text.secondary' }}>
            <li>Roblox gameplay</li>
            <li>Viewer queue</li>
            <li>Clip review</li>
          </Box>
          <Button href={siteConfig.twitchUrl} sx={{ mt: 1 }}>
            Go to stream
          </Button>
        </Paper>
      </Paper>

      {isLive && (
        <Paper sx={{ p: 2 }}>
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Stream + Chat
          </Typography>
          <Box display="grid" gap={1} sx={{ gridTemplateColumns: { md: '2fr 1fr' } }}>
            <Box
              component="iframe"
              src={`https://player.twitch.tv/?channel=${encodeURIComponent(
                siteConfig.twitchLogin,
              )}&parent=${encodeURIComponent(embedParent)}&muted=true`}
              title="Twitch Stream"
              allowFullScreen
              sx={{
                width: '100%',
                border: 0,
                aspectRatio: '16/9',
                borderRadius: 2,
              }}
            />
            <Box
              component="iframe"
              src={`https://www.twitch.tv/embed/${encodeURIComponent(
                siteConfig.twitchLogin,
              )}/chat?parent=${encodeURIComponent(embedParent)}`}
              title="Twitch Chat"
              sx={{
                width: '100%',
                border: 0,
                minHeight: 400,
                borderRadius: 2,
              }}
            />
          </Box>
        </Paper>
      )}

      <Paper sx={{ p: 2 }}>
        <Typography variant="h5" sx={{ mb: 1.5 }}>
          Content
        </Typography>
        <Box display="grid" gap={1} sx={{ gridTemplateColumns: { md: 'repeat(3,1fr)' } }}>
          {highlightCards.map((card) => (
            <Card key={card.title} variant="outlined">
              <CardContent>
                <Chip size="small" label={card.tag} sx={{ mb: 1 }} />
                <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                  {card.title}
                </Typography>
                <Typography color="text.secondary">{card.copy}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h5" sx={{ mb: 1.5 }}>
          Schedule
        </Typography>
        {scheduleError && <Typography color="error">{scheduleError}</Typography>}
        {scheduleLoading && <Typography color="text.secondary">Loading schedule...</Typography>}
        {!scheduleLoading && !scheduleError && (
          <Box display="grid" gap={1} sx={{ gridTemplateColumns: { md: 'repeat(3,1fr)' } }}>
            {upcoming.length === 0 && (
              <Card variant="outlined">
                <CardContent>
                  <Typography>No upcoming segments listed.</Typography>
                </CardContent>
              </Card>
            )}
            {upcoming.map((segment) => (
              <Card key={segment.id} variant="outlined">
                <CardContent>
                  <Chip
                    size="small"
                    label={segment.category?.name ?? 'Stream'}
                    sx={{ mb: 1 }}
                  />
                  <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                    {segment.title || 'Untitled stream'}
                  </Typography>
                  <Typography color="text.secondary">
                    {formatLocalDate(segment.start_time)}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Paper>

      <Paper id="social-links" sx={{ p: 2 }}>
        <Typography variant="h5" sx={{ mb: 1.5 }}>
          Links
        </Typography>
        <Box display="grid" gap={1.2} sx={{ gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' } }}>
          {socialProfiles.map((social) => (
            <Card key={social.path} variant="outlined">
              <Button
                href={social.path}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  p: 1.5,
                  gap: 1.2,
                }}
              >
                <Box sx={{ color: 'primary.main', display: 'inline-flex', alignItems: 'center' }}>
                  {social.icon}
                </Box>
                <Box sx={{ textAlign: 'left' }}>
                  <Typography variant="subtitle2" color="text.primary">
                    {social.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {social.username}
                  </Typography>
                </Box>
              </Button>
            </Card>
          ))}
        </Box>
      </Paper>
    </Box>
  )
}
