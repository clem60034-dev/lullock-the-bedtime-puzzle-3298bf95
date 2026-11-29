[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/clem60034-dev/lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/clem60034-dev/lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle

A slow bedtime puzzle that dims you to sleep. One session, one wooden lantern wheel: drag it (or use ← →) to bring the lit petal to the moon. Each settled petal dims the room a little and quiets the faint lullaby a little. After three, a short 4–7–8 breathing circle closes the session. No score, no timer, no fail state — just winding down.

Built for make.fun's [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) bounty.

Referral: https://make.fun/r/ztv1pq6w

## How to open it

Serve `game/` with any static server and open `index.html` in desktop Chrome — no install, no network:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Click **Begin winding down** (sound starts on that click, as browsers require), then drag the wheel slowly. The wheel is deliberately sluggish — it never spins fast, however hard you pull.

## Files

- `game/index.html` — the page; `game/style.css` — calm amber styling
- `game/src/app.js` — session loop, drag/keyboard input, dimming, shot modes
- `game/src/config.js` — tuning: slow turn, three targets, amber-to-night palette, 4–7–8 breath
- `game/src/wheel.js` — the wooden lantern wheel, drawn on canvas
- `game/src/audio.js` — the faint WebAudio lullaby (sine tones, no audio files)
- `game/src/breath.js` — the closing 4–7–8 breathing circle
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
