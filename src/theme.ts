import { alpha, createTheme } from '@mui/material/styles'

export function createAppTheme(mode: 'light' | 'dark', primary: string) {
  const isLight = mode === 'light'

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primary,
      },
      background: {
        default: isLight ? '#f3f5f8' : '#0f1218',
        paper: isLight ? '#ffffff' : '#171b22',
      },
    },
    shape: {
      borderRadius: 14,
    },
    typography: {
      fontFamily: 'Manrope, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      h1: {
        fontFamily: 'Sora, Manrope, sans-serif',
        fontWeight: 700,
      },
      h2: {
        fontFamily: 'Sora, Manrope, sans-serif',
        fontWeight: 700,
      },
      h3: {
        fontFamily: 'Sora, Manrope, sans-serif',
        fontWeight: 700,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            margin: 0,
            backgroundColor: isLight ? '#f3f5f8' : '#0f1218',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            borderBottom:
              '1px solid ' + alpha(isLight ? '#132033' : '#e4ebf8', 0.12),
            boxShadow: 'none',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  })
}
