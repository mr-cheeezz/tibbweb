import { twitchRuntime } from './twitchRuntime'

const HELIX_BASE = 'https://api.twitch.tv/helix'

type TwitchClip = {
  id: string
  url: string
  embed_url: string
  title: string
  creator_name: string
  created_at: string
  thumbnail_url: string
  view_count: number
}

type TwitchScheduleSegment = {
  id: string
  title: string
  start_time: string
  end_time: string
  canceled_until: string | null
  category: {
    name: string
  } | null
}

type TwitchVideo = {
  id: string
  stream_id: string
  user_id: string
  user_login: string
  user_name: string
  title: string
  description: string
  created_at: string
  published_at: string
  url: string
  thumbnail_url: string
  viewable: string
  view_count: number
  language: string
  type: string
  duration: string
}

type HelixResponse<T> = {
  data: T[]
  message?: string
  error?: string
}

type TwitchChatColor = {
  user_id: string
  user_login: string
  user_name: string
  color: string
}

type TwitchStream = {
  id: string
  user_id: string
}

function validateConfig() {
  if (!twitchRuntime.clientId || !twitchRuntime.appToken) {
    throw new Error('Missing generated Twitch runtime token. Run npm run twitch:token')
  }
}

async function helixFetch<T>(path: string): Promise<T[]> {
  validateConfig()

  const response = await fetch(`${HELIX_BASE}${path}`, {
    headers: {
      'Client-Id': twitchRuntime.clientId,
      Authorization: `Bearer ${twitchRuntime.appToken}`,
    },
  })

  if (response.status === 404) {
    return []
  }

  const payload = (await response.json().catch(() => ({}))) as HelixResponse<T>

  if (!response.ok) {
    const detail = payload.message || payload.error || 'Twitch API request failed'
    throw new Error(`Twitch API failed (${response.status}): ${detail}`)
  }

  return payload.data || []
}

async function resolveBroadcasterId(): Promise<string> {
  if (twitchRuntime.broadcasterId) {
    return twitchRuntime.broadcasterId
  }

  const users = await helixFetch<{ id: string }>(
    `/users?login=${encodeURIComponent(twitchRuntime.login)}`,
  )

  if (users.length === 0) {
    throw new Error('Could not resolve broadcaster id from twitchRuntime.login')
  }

  return users[0].id
}

export async function getScheduleSegments(): Promise<TwitchScheduleSegment[]> {
  const broadcasterId = await resolveBroadcasterId()
  const data = await helixFetch<TwitchScheduleSegment>(
    `/schedule?broadcaster_id=${encodeURIComponent(broadcasterId)}&first=12`,
  )
  return data.filter((segment) => !segment.canceled_until)
}

export async function getTopClipsByWindow(
  startedAt: string,
  endedAt: string,
): Promise<TwitchClip[]> {
  const broadcasterId = await resolveBroadcasterId()
  const params = new URLSearchParams({
    broadcaster_id: broadcasterId,
    started_at: startedAt,
    ended_at: endedAt,
    first: '6',
  })
  return helixFetch<TwitchClip>(`/clips?${params.toString()}`)
}

export async function getTopRecentClips(): Promise<TwitchClip[]> {
  const broadcasterId = await resolveBroadcasterId()
  const params = new URLSearchParams({
    broadcaster_id: broadcasterId,
    first: '12',
  })
  return helixFetch<TwitchClip>(`/clips?${params.toString()}`)
}

export async function getStreamerChatColor(): Promise<string | null> {
  const broadcasterId = await resolveBroadcasterId()
  const data = await helixFetch<TwitchChatColor>(
    `/chat/color?user_id=${encodeURIComponent(broadcasterId)}`,
  )
  const color = data[0]?.color?.trim()

  if (!color) {
    return null
  }

  return color
}

export async function getRedditRecapHighlights(): Promise<TwitchVideo[]> {
  const broadcasterId = await resolveBroadcasterId()
  const params = new URLSearchParams({
    user_id: broadcasterId,
    type: 'highlight',
    first: '50',
  })

  const videos = await helixFetch<TwitchVideo>(`/videos?${params.toString()}`)
  return videos
    .filter((video) => {
      const haystack = `${video.title} ${video.description}`.toLowerCase()
      return haystack.includes('reddit recap')
    })
    .slice(0, 4)
}

export async function getIsLive(): Promise<boolean> {
  const broadcasterId = await resolveBroadcasterId()
  const params = new URLSearchParams({
    user_id: broadcasterId,
    first: '1',
  })
  const streams = await helixFetch<TwitchStream>(`/streams?${params.toString()}`)
  return streams.length > 0
}

export type { TwitchClip, TwitchScheduleSegment, TwitchVideo }
