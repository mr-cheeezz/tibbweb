import fs from 'node:fs/promises'
import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config()

const username = (process.env.ROBLOX_USERNAME || '').trim()
const rawCookie = (process.env.ROBLOX_COOKIE || '').trim()
const cookie = rawCookie.replace(/^\.ROBLOSECURITY=/, '')

if (!username) {
  console.error('Missing ROBLOX_USERNAME in .env')
  process.exit(1)
}

if (!cookie) {
  console.error('Missing ROBLOX_COOKIE in .env')
  process.exit(1)
}

const outPath = path.join(process.cwd(), 'public', 'roblox-profile.json')
let csrfToken = ''

async function robloxFetch(url, options = {}) {
  const headers = {
    ...(options.headers || {}),
    Cookie: `.ROBLOSECURITY=${cookie}`,
  }

  if (csrfToken) {
    headers['x-csrf-token'] = csrfToken
  }

  const response = await fetch(url, { ...options, headers })

  if (response.status === 403) {
    const nextToken = response.headers.get('x-csrf-token')
    if (nextToken && nextToken !== csrfToken) {
      csrfToken = nextToken
      const retryHeaders = {
        ...(options.headers || {}),
        Cookie: `.ROBLOSECURITY=${cookie}`,
        'x-csrf-token': csrfToken,
      }
      return fetch(url, { ...options, headers: retryHeaders })
    }
  }

  return response
}

async function getUserByUsername(input) {
  const response = await fetch('https://users.roblox.com/v1/usernames/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usernames: [input], excludeBannedUsers: false }),
  })

  if (!response.ok) {
    throw new Error(`Username lookup failed (${response.status})`)
  }

  const payload = await response.json()
  const user = payload?.data?.[0]
  if (!user?.id) {
    throw new Error('No Roblox user found for ROBLOX_USERNAME')
  }

  return user
}

async function getJsonOrNull(url, options) {
  const response = await robloxFetch(url, options)
  if (!response.ok) {
    return null
  }
  return response.json()
}

const user = await getUserByUsername(username)
const userId = user.id

const [followers, friends, followings, thumb, presence, groups] = await Promise.all([
  getJsonOrNull(`https://friends.roblox.com/v1/users/${userId}/followers/count`),
  getJsonOrNull(`https://friends.roblox.com/v1/users/${userId}/friends/count`),
  getJsonOrNull(`https://friends.roblox.com/v1/users/${userId}/followings/count`),
  getJsonOrNull(
    `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=150x150&format=Png&isCircular=false`,
  ),
  getJsonOrNull('https://presence.roblox.com/v1/presence/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userIds: [userId] }),
  }),
  getJsonOrNull(`https://groups.roblox.com/v1/users/${userId}/groups/roles`),
])

const presenceType = presence?.userPresences?.[0]?.userPresenceType
const presenceLabel =
  presenceType === 0
    ? 'Offline'
    : presenceType === 1
      ? 'Online'
      : presenceType === 2
        ? 'In Game'
        : presenceType === 3
          ? 'In Studio'
          : 'Unknown'

const payload = {
  userId,
  username: user.name,
  displayName: user.displayName,
  profileUrl: `https://www.roblox.com/users/${userId}/profile`,
  avatarUrl: thumb?.data?.[0]?.imageUrl || '',
  followers: followers?.count ?? null,
  friends: friends?.count ?? null,
  following: followings?.count ?? null,
  presence: presenceLabel,
  groupCount: Array.isArray(groups?.data) ? groups.data.length : null,
  bio: `@${user.name} on Roblox. Follow to join games and keep up with live sessions.`,
  updatedAt: new Date().toISOString(),
}

await fs.writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
console.log(`Wrote ${outPath}`)
