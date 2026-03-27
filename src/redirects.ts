import { siteConfig } from './siteConfig'

export const socialRedirects: Record<string, string> = {
  '/donate': 'https://streamlabs.com/tibb12/tip',
  '/discord': 'https://discord.gg/tibb12-458095428840456195',
  '/reddit': 'https://reddit.com/r/Tibb12/',
  '/reddit/new': 'https://reddit.com/r/Tibb12/new/',
  '/reddit/submit': 'https://reddit.com/r/Tibb12/submit',
  '/twitter': 'https://twitter.com/tibb12ttv',
  '/x': 'https://twitter.com/tibb12ttv',
  '/youtube': 'https://youtube.com/@tibb12',
  '/yt': 'https://youtube.com/@tibb12',
  '/instagram': 'https://instagram.com/tibb12/',
  '/facebook': 'https://facebook.com/tibb12/',
  '/tiktok': 'https://tiktok.com/@tibb12',
  '/kick': 'https://kick.com/tibb',
  '/twitch': siteConfig.twitchUrl,
  '/roblox': siteConfig.robloxUrl,
  '/spotify': siteConfig.spotifyUrl,
}

export function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith('/')) {
    return path.slice(0, -1)
  }

  return path
}
