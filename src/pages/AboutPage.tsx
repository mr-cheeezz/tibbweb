import { useEffect, useState } from 'react'
import { Avatar, Box, Button, Card, CardContent, Paper, Typography } from '@mui/material'

type RobloxProfile = {
  userId: number
  username: string
  displayName: string
  profileUrl: string
  avatarUrl: string
  followers: number | null
  friends: number | null
  following: number | null
  presence: string
  groupCount: number | null
  bio: string
  updatedAt: string
}

export function AboutPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [profile, setProfile] = useState<RobloxProfile | null>(null)

  useEffect(() => {
    async function loadProfile() {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch('/roblox-profile.json')
        if (!response.ok) {
          throw new Error('Run npm run roblox:sync to generate roblox-profile.json')
        }
        setProfile((await response.json()) as RobloxProfile)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load Roblox profile data')
      } finally {
        setLoading(false)
      }
    }

    void loadProfile()
  }, [])

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>
        Roblox Profile
      </Typography>

      {loading && <Typography color="text.secondary">Loading Roblox profile...</Typography>}

      {error && <Typography color="error">{error}</Typography>}

      {!loading && !error && profile && (
        <Box display="grid" gap={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar src={profile.avatarUrl} alt={profile.displayName} sx={{ width: 76, height: 76 }} />
            <Box>
              <Typography variant="h5">{profile.displayName}</Typography>
              <Typography color="text.secondary">@{profile.username}</Typography>
            </Box>
          </Box>

          <Typography color="text.secondary">{profile.bio}</Typography>

          <Box display="grid" gap={1} sx={{ gridTemplateColumns: { md: 'repeat(3,1fr)' } }}>
            <Card variant="outlined">
              <CardContent>
                <Typography color="text.secondary">Followers</Typography>
                <Typography variant="h5">{profile.followers?.toLocaleString() ?? '--'}</Typography>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent>
                <Typography color="text.secondary">Presence</Typography>
                <Typography variant="h5">{profile.presence}</Typography>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent>
                <Typography color="text.secondary">Friends</Typography>
                <Typography variant="h5">{profile.friends?.toLocaleString() ?? '--'}</Typography>
              </CardContent>
            </Card>
          </Box>

          <Box>
            <Button variant="outlined" href={profile.profileUrl} target="_blank" rel="noreferrer">
              View Roblox Profile
            </Button>
          </Box>

          <Typography color="text.secondary">
            Updated: {new Date(profile.updatedAt).toLocaleString()}
          </Typography>
        </Box>
      )}
    </Paper>
  )
}
