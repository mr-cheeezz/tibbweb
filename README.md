# tibb12 Website (React + TypeScript)

Static React site for streamer **tibb12**. Serve as static files with Nginx.

## Local development

```bash
npm install
cp .env.example .env
npm run twitch:token
npm run roblox:sync
npm run dev
```

## Required `.env`

Only these are required:

- `TWITCH_CLIENT_ID`
- `TWITCH_CLIENT_SECRET`
- `ROBLOX_USERNAME`
- `ROBLOX_COOKIE`

## Token + Roblox sync

Run these before build/deploy:

```bash
npm run twitch:token
npm run roblox:sync
```

What they do:

- `twitch:token`: fetches Twitch app token and writes `src/twitchRuntime.ts`
- `roblox:sync`: fetches Roblox profile snapshot and writes `public/roblox-profile.json`

## Routes

- `/` home (includes real schedule section)
- `/schedule` full schedule + clip windows
- `/highlights` top recent clips
- `/about` Roblox profile card from synced JSON

## Build

```bash
npm run build
```
