# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Status

This is a **pirate-themed Flappy Bird game** (Flappy Ship) in active development. It uses **Phaser 4.1.0** for the game engine and **Capacitor 8.3.3** for iOS/Android wrapping. Core gameplay loop is implemented with scenes for boot, menu, game, and game over states.

## Commands

```bash
npm run dev           # Start Vite dev server with HMR (port 8080)
npm run build         # Production build → dist/ (minified with Terser)
npm run dev-nolog     # Dev without Phaser's startup messages
npm run build-nolog   # Build without Phaser's build messages
```

Capacitor (already initialized):
```bash
npm run build && npx cap sync   # Rebuild and sync to native projects
npx cap open ios                # Open in Xcode
npx cap open android            # Open in Android Studio
```

## Project Setup

Dependencies (Phaser and Capacitor) are already installed. To set up a fresh environment:

```bash
npm install
```

Capacitor is pre-initialized. To sync native projects after rebuilding:

```bash
npm run build && npx cap sync
```

## Current Architecture

```
src/
  main.ts                    ← Entry point; calls StartGame('game-container')
  game/
    main.ts                  ← StartGame function; creates Phaser.Game with scene list
    constants.ts             ← Shared constants (GAME_WIDTH=390, GAME_HEIGHT=844)
    scenes/
      Boot.ts                ← Bootstrap scene; preload assets
      Preloader.ts           ← Preloader scene (may be consolidated with Boot)
      MainMenu.ts            ← Main menu UI and navigation
      GameScene.ts           ← Core gameplay loop; manages ship, obstacles, scoring
      GameOver.ts            ← Game over screen; displays score, restart logic
    objects/
      Ship.ts                ← Player sprite; arcade physics, flap() sets velocityY
      Obstacle.ts            ← Obstacle pair (top+bottom); moves left
    utils/
      ScoreManager.ts        ← localStorage high score persistence
public/
  images/                    ← Game assets (ship, background, obstacles, etc.)
  audio/                     ← Sound effects (flap, crash, etc.)
dist/                        ← Production build output (generated)
vite/
  config.dev.mjs             ← Dev server config (port 8080, Phaser chunk)
  config.prod.mjs            ← Production config (Terser minification, Phaser chunk)
```

## Key Game Design Details

- **Viewport**: 390×844 (iPhone-friendly portrait)
- **Physics**: Arcade physics, `gravity.y = 800`; flap sets `velocityY = -400`
- **Obstacles**: Spawn every 2 seconds at x=450, move at `velocityX = -200`, gap of 180px
- **Ship rotation**: Clamped to `velocity.y * 0.05` between -30° and 60°
- **Collision**: `physics.add.overlap` between ship sprite and obstacles group → starts GameOverScene
- **Score**: Increments via `time.delayedCall(1100ms)` after each obstacle spawns (when ship would pass it)
- **Bounds check**: If ship.y > 844 or < 0, trigger collision handler

## Build & Config Notes

**Vite Configuration:**
- Separate configs for dev (`vite/config.dev.mjs`) and prod (`vite/config.prod.mjs`)
- Both chunk Phaser separately for faster initial load
- Production config uses Terser with 2-pass compression and mangling, strips comments
- Server port: 8080

**TypeScript:**
- `noEmit: true` — Vite handles bundling; tsc is type-check only
- `noUnusedLocals` and `noUnusedParameters` enabled — remove unused vars
- `allowImportingTsExtensions: true` — import `.ts` files directly in source
- `moduleResolution: "bundler"` — Vite-compatible module resolution

## Capacitor Notes

- `ios/` and `android/` folders are auto-generated — do not hand-edit native files
- `capacitor.config.ts` sets `webDir: "dist"` and `androidScheme: "https"`
- Always run `npm run build && npx cap sync` before opening in Xcode/Android Studio
