import fs from 'node:fs/promises'
import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config()

const cwd = process.cwd()
const runtimePath = path.join(cwd, 'src', 'twitchRuntime.ts')

const clientId = process.env.TWITCH_CLIENT_ID || ''
const clientSecret = process.env.TWITCH_CLIENT_SECRET || ''

if (!clientId || !clientSecret) {
  console.error('Missing TWITCH_CLIENT_ID or TWITCH_CLIENT_SECRET in .env')
  process.exit(1)
}

const body = new URLSearchParams({
  client_id: clientId,
  client_secret: clientSecret,
  grant_type: 'client_credentials',
})

const response = await fetch('https://id.twitch.tv/oauth2/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: body.toString(),
})

const payload = await response.json().catch(() => ({}))
if (!response.ok || !payload?.access_token) {
  const detail = payload?.message || payload?.error || 'token request failed'
  console.error(`Failed to fetch app token (${response.status}): ${detail}`)
  process.exit(1)
}

const token = payload.access_token
const expiresIn = Number(payload.expires_in || 0)
const expiryIso = new Date(Date.now() + expiresIn * 1000).toISOString()

const runtimeContent = `export const twitchRuntime = {
  clientId: '${clientId}',
  appToken: '${token}',
  login: 'tibb12',
  broadcasterId: '',
} as const
`

await fs.writeFile(runtimePath, runtimeContent, 'utf8')

console.log('Updated src/twitchRuntime.ts with fresh Twitch app token')
console.log(`Token expires around: ${expiryIso}`)
