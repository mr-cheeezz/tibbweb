import { useEffect, useMemo, useState } from 'react'
import {
  BrowserRouter,
  Link as RouterLink,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  CssBaseline,
  Stack,
  Switch,
  Toolbar,
  Typography,
} from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { normalizePath, socialRedirects } from './redirects'
import { AboutPage } from './pages/AboutPage'
import { ErrorPage } from './pages/ErrorPage'
import { HighlightsPage } from './pages/HighlightsPage'
import { HomePage } from './pages/HomePage'
import { SchedulePage } from './pages/SchedulePage'
import { getIsLive, getStreamerChatColor } from './twitchApi'
import { createAppTheme } from './theme'

type RedirectGateProps = {
  mode: 'light' | 'dark'
  onToggleMode: () => void
  isLive: boolean
}

function navSx(isActive: boolean) {
  return {
    borderRadius: 999,
    px: 1.2,
    color: isActive ? 'primary.main' : 'text.secondary',
    bgcolor: isActive ? 'action.selected' : 'transparent',
  }
}

function RedirectGate({ mode, onToggleMode, isLive }: RedirectGateProps) {
  const location = useLocation()
  const path = normalizePath(location.pathname)
  const redirectTarget = socialRedirects[path]

  useEffect(() => {
    if (redirectTarget) {
      window.location.replace(redirectTarget)
    }
  }, [redirectTarget])

  if (redirectTarget) {
    return (
      <Container maxWidth="md" sx={{ py: 10 }}>
        <Typography>Redirecting to {redirectTarget}...</Typography>
      </Container>
    )
  }

  return (
    <Box>
      <AppBar position="sticky" color="inherit">
        <Toolbar sx={{ gap: 2, flexWrap: 'wrap' }}>
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{
              textDecoration: 'none',
              color: 'text.primary',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Avatar src="/logo.png" alt="Tibb12 logo" sx={{ width: 32, height: 32 }}>
              T
            </Avatar>
            Tibb12
          </Typography>

          <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
            <Button component={RouterLink} to="/" sx={navSx(path === '/')}>
              Home
            </Button>
            <Button component={RouterLink} to="/schedule" sx={navSx(path === '/schedule')}>
              Schedule
            </Button>
            <Button component={RouterLink} to="/highlights" sx={navSx(path === '/highlights')}>
              Highlights
            </Button>
            <Button component={RouterLink} to="/about" sx={navSx(path === '/about')}>
              About
            </Button>
            <Button href="/donate">Donate</Button>
          </Stack>

          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {mode === 'light' ? 'Light' : 'Dark'}
            </Typography>
            <Switch checked={mode === 'dark'} onChange={onToggleMode} />
            <Button variant="contained" href="/twitch">
              {isLive ? 'Watch Live' : 'Follow on Twitch'}
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 2.5 }}>
        <Outlet />
      </Container>
    </Box>
  )
}

function App() {
  const [mode, setMode] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme')
    return saved === 'dark' ? 'dark' : 'light'
  })
  const [primaryColor, setPrimaryColor] = useState('#9147ff')
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    localStorage.setItem('theme', mode)
  }, [mode])

  useEffect(() => {
    async function syncTwitchColor() {
      try {
        const color = await getStreamerChatColor()
        if (color && /^#[0-9a-fA-F]{6}$/.test(color)) {
          setPrimaryColor(color)
        }
      } catch {
        // keep fallback color
      }
    }

    void syncTwitchColor()
  }, [])

  useEffect(() => {
    let mounted = true

    async function syncLiveStatus() {
      try {
        const live = await getIsLive()
        if (mounted) {
          setIsLive(live)
        }
      } catch {
        if (mounted) {
          setIsLive(false)
        }
      }
    }

    void syncLiveStatus()
    const timer = window.setInterval(() => {
      void syncLiveStatus()
    }, 60_000)

    return () => {
      mounted = false
      window.clearInterval(timer)
    }
  }, [])

  const theme = useMemo(() => createAppTheme(mode, primaryColor), [mode, primaryColor])

  const toggleMode = () => {
    setMode((current) => (current === 'light' ? 'dark' : 'light'))
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route element={<RedirectGate mode={mode} onToggleMode={toggleMode} isLive={isLive} />}>
            <Route path="/" element={<HomePage isLive={isLive} />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/highlights" element={<HighlightsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/403" element={<ErrorPage code={403} />} />
            <Route path="/404" element={<ErrorPage code={404} />} />
            <Route path="*" element={<ErrorPage code={404} />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
