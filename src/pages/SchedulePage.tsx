import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Card, CardContent, Chip, Paper, Typography } from '@mui/material'
import { getScheduleSegments, type TwitchScheduleSegment } from '../twitchApi'

function formatLocalDate(iso: string): string {
  return new Date(iso).toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function SchedulePage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [schedule, setSchedule] = useState<TwitchScheduleSegment[]>([])

  const upcoming = useMemo(() => {
    const now = Date.now()
    return schedule.filter((segment) => new Date(segment.start_time).getTime() >= now)
  }, [schedule])

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const segments = await getScheduleSegments()
        setSchedule(segments)
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unknown Twitch API error')
      } finally {
        setLoading(false)
      }
    }

    void load()
  }, [])

  return (
    <Box display="grid" gap={2}>
      <Paper sx={{ p: 2, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        <Typography variant="h4">Stream Schedule</Typography>
        <Box display="flex" gap={1}>
          <Button variant="contained" href="/twitch">
            Watch Live
          </Button>
          <Button variant="outlined" component={RouterLink} to="/">
            Back Home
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
          <Typography color="text.secondary">Loading schedule...</Typography>
        </Paper>
      )}

      {!loading && !error && (
        <Paper sx={{ p: 2 }}>
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Upcoming Streams
          </Typography>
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
                  <Chip size="small" label={segment.category?.name ?? 'Stream'} sx={{ mb: 1 }} />
                  <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                    {segment.title || 'Untitled stream'}
                  </Typography>
                  <Typography color="text.secondary">{formatLocalDate(segment.start_time)}</Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Paper>
      )}
    </Box>
  )
}
