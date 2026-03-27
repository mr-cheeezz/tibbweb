import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Paper, Typography } from '@mui/material'

type ErrorPageProps = {
  code: 403 | 404
}

export function ErrorPage({ code }: ErrorPageProps) {
  const title = code === 403 ? 'Access Denied' : 'Page Not Found'
  const copy =
    code === 403
      ? "You don't have permission to view this page."
      : "This page doesn't exist or the link is broken."

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="overline">Error {code}</Typography>
      <Typography variant="h3" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Typography color="text.secondary">{copy}</Typography>
      <Box display="flex" gap={1} sx={{ mt: 2 }}>
        <Button variant="contained" component={RouterLink} to="/">
          Back Home
        </Button>
        <Button variant="outlined" href="/twitch">
          Open Twitch
        </Button>
      </Box>
    </Paper>
  )
}
